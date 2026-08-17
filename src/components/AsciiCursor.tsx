import React, { useEffect, useRef } from 'react';
import './AsciiCursor.css';

export interface AsciiCursorProps {
  characters?: string;
  color?: string;
  cellSize?: number;
  fontSize?: number;
  spread?: number;
  persistence?: number;
  enableFade?: boolean;
  /** Hard cap on cells activated per single pointer event / traversal */
  activationBudget?: number;
  className?: string;
}

interface ActiveCell {
  col: number;
  row: number;
  char: string;
  bornAt: number;
}

export const AsciiCursor: React.FC<AsciiCursorProps> = ({
  color = '#f0eee9',
  cellSize = 34,
  fontSize = 14,
  spread = 16,
  persistence = 0.65,
  enableFade = true,
  activationBudget = 30,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number | null = null;
    const activeCells = new Map<string, ActiveCell>();
    const halfCell = cellSize / 2;
    const persistenceMs = persistence * 1000;

    let lastCol = -9999;
    let lastRow = -9999;
    let prevX = -9999;
    let prevY = -9999;
    let moveDirX = 0;
    let moveDirY = 0;

    /**
     * Weighted character selection:
     * · = 40%, : = 20%, + = 15%, × = 10%, ◇ = 10%, * = 5%
     */
    const getWeightedChar = (): string => {
      const r = Math.random();
      if (r < 0.40) return '·';
      if (r < 0.60) return ':';
      if (r < 0.75) return '+';
      if (r < 0.85) return '×';
      if (r < 0.95) return '◇';
      return '*';
    };

    const cellKey = (col: number, row: number): string => `${col},${row}`;

    const resizeCanvas = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
    };

    resizeCanvas();

    // Activate or refresh a cell. Returns true if a new cell was created.
    const activateCell = (col: number, row: number, now: number): boolean => {
      const key = cellKey(col, row);
      const existing = activeCells.get(key);
      if (existing) {
        // Revisited cell: refresh lifetime to move back to core zone, retain symbol
        existing.bornAt = now;
        return false;
      }
      activeCells.set(key, {
        col,
        row,
        char: getWeightedChar(),
        bornAt: now,
      });
      return true;
    };

    // Activate cells with soft directional weighting around pointer / step position.
    const activateCellNeighborhood = (
      pointerX: number,
      pointerY: number,
      now: number,
      budgetRemaining: number,
      dirX: number = moveDirX,
      dirY: number = moveDirY
    ): number => {
      const scanRange = Math.ceil(spread / cellSize) + 1;
      const centerCol = Math.floor(pointerX / cellSize);
      const centerRow = Math.floor(pointerY / cellSize);
      let newCount = 0;
      const isMoving = dirX !== 0 || dirY !== 0;

      for (let dr = -scanRange; dr <= scanRange; dr++) {
        for (let dc = -scanRange; dc <= scanRange; dc++) {
          if (newCount >= budgetRemaining) return newCount;

          const col = centerCol + dc;
          const row = centerRow + dr;
          const cellCenterX = col * cellSize + halfCell;
          const cellCenterY = row * cellSize + halfCell;

          const vX = cellCenterX - pointerX;
          const vY = cellCenterY - pointerY;
          const distance = Math.hypot(vX, vY);

          let effectiveSpread = spread;

          if (isMoving && distance > 0) {
            // Soft directional weighting: continuous attenuation ahead of cursor
            const projection = vX * dirX + vY * dirY;
            if (projection > 0) {
              const factor = Math.max(0.45, 1 - (projection / spread) * 0.55);
              effectiveSpread = spread * factor;
            }
          }

          if (distance <= effectiveSpread) {
            const isNew = activateCell(col, row, now);
            if (isNew) newCount++;
          }
        }
      }
      return newCount;
    };

    // Bresenham grid traversal between grid cells along the movement vector.
    const traverseGridCells = (
      col0: number,
      row0: number,
      col1: number,
      row1: number,
      pointerX: number,
      pointerY: number,
      now: number
    ) => {
      let dc = Math.abs(col1 - col0);
      let dr = Math.abs(row1 - row0);
      const sc = col0 < col1 ? 1 : -1;
      const sr = row0 < row1 ? 1 : -1;
      let err = dc - dr;

      let col = col0;
      let row = row0;
      let budgetUsed = 0;

      while (true) {
        if (budgetUsed >= activationBudget) break;

        const cellCX = col * cellSize + halfCell;
        const cellCY = row * cellSize + halfCell;
        budgetUsed += activateCellNeighborhood(cellCX, cellCY, now, activationBudget - budgetUsed);

        if (col === col1 && row === row1) break;

        const e2 = 2 * err;
        if (e2 > -dr) {
          err -= dr;
          col += sc;
        }
        if (e2 < dc) {
          err += dc;
          row += sr;
        }
      }

      if (budgetUsed < activationBudget) {
        activateCellNeighborhood(pointerX, pointerY, now, activationBudget - budgetUsed);
      }
    };

    // --- RAF Render Loop ---

    const render = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.font = `400 ${fontSize}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (const [key, cell] of activeCells) {
        const age = now - cell.bornAt;

        if (age >= persistenceMs) {
          activeCells.delete(key);
          continue;
        }

        const progress = age / persistenceMs; // 0.0 (brand new) -> 1.0 (expired)

        // 3-Zone Hierarchy Alpha & Character Falloff
        let effectiveAlpha: number;
        let displayChar = cell.char;

        if (progress < 0.25) {
          // Core Zone (0.0 to 0.25): strong, crisp focus near cursor (0.42 -> 0.30)
          const t = progress / 0.25;
          effectiveAlpha = 0.42 * (1 - t) + 0.30 * t;
        } else if (progress < 0.65) {
          // Mid Trail (0.25 to 0.65): medium opacity (0.30 -> 0.16)
          const t = (progress - 0.25) / 0.40;
          effectiveAlpha = 0.30 * (1 - t) + 0.16 * t;
        } else {
          // Outer Dissolving Trail (0.65 to 1.0): subtle opacity (0.16 -> 0.04)
          const t = (progress - 0.65) / 0.35;
          effectiveAlpha = 0.16 * (1 - t) + 0.04 * t;

          // Dissolve heavier symbols into subtle dots/colons in outer trail
          if (cell.char === '◇' || cell.char === '*' || cell.char === '×') {
            displayChar = progress > 0.85 ? '·' : ':';
          }
        }

        const alpha = enableFade ? effectiveAlpha : 0.35;

        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = color;

        const renderX = cell.col * cellSize + halfCell;
        const renderY = cell.row * cellSize + halfCell;
        ctx.fillText(displayChar, renderX, renderY);
      }

      ctx.restore();

      if (activeCells.size > 0) {
        animationFrameId = requestAnimationFrame(render);
      } else {
        animationFrameId = null;
      }
    };

    const startLoopIfNeeded = () => {
      if (animationFrameId === null) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    // --- Pointer Handling ---

    const handlePointerMove = (e: PointerEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      const now = performance.now();

      if (prevX !== -9999) {
        const dx = x - prevX;
        const dy = y - prevY;
        const dist = Math.hypot(dx, dy);
        if (dist > 3) {
          moveDirX = dx / dist;
          moveDirY = dy / dist;
        }
      }
      prevX = x;
      prevY = y;

      const col = Math.floor(x / cellSize);
      const row = Math.floor(y / cellSize);

      if (lastCol === -9999) {
        activateCellNeighborhood(x, y, now, activationBudget);
      } else if (col !== lastCol || row !== lastRow) {
        traverseGridCells(lastCol, lastRow, col, row, x, y, now);
      }

      lastCol = col;
      lastRow = row;

      startLoopIfNeeded();
    };

    const handleResize = () => {
      resizeCanvas();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
    };
  }, [color, cellSize, fontSize, spread, persistence, enableFade, activationBudget]);

  return (
    <canvas
      ref={canvasRef}
      className={`ascii-cursor-canvas ${className}`}
    />
  );
};

export default AsciiCursor;
