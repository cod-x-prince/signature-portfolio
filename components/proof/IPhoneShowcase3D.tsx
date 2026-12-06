"use client";

import React, { useEffect, useRef, useState } from 'react';
import NextImage from 'next/image';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { ClientProofProfile } from '@/content/results';

export interface IPhoneShowcase3DProps {
  profiles: ClientProofProfile[];
  activeIndex: number;
  scrollProgressRef: React.MutableRefObject<number>;
  isDesktop?: boolean;
  reduceMotion: boolean;
  onSelectProfile?: (index: number) => void;
}

type RenderMode = 'loading' | 'webgl' | 'error';

const PHONE_WORLD_HEIGHT = 6.0;
const SCREEN_CANVAS_W = 780;
const SCREEN_CANVAS_H = 1688;
// Leave room for Dynamic Island pill & top status chrome while keeping remaining height full width
const STATUS_SAFE_TOP = 84;
const REEL_SLOT_H = SCREEN_CANVAS_H - STATUS_SAFE_TOP;
const REEL_STRIDE_H = REEL_SLOT_H;

const MODEL_URL = '/models/iphone_14_pro.glb';
const LOCAL_DRACO_PATH = '/draco/';

interface CalibratedScreenGeometry {
  frontPlaneZ: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  meshCount: number;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function createRoundedScreenGeometry(width: number, height: number, radius: number): THREE.ShapeGeometry {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw * 0.45, hh * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geom = new THREE.ShapeGeometry(shape, 24);
  const posAttr = geom.attributes.position;
  const uvs = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i += 1) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    uvs[i * 2] = (x + hw) / width;
    uvs[i * 2 + 1] = (y + hh) / height;
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geom;
}

function drawStatusOverlay(ctx: CanvasRenderingContext2D): void {
  // Subtle authentic iOS status chrome flanking the Dynamic Island
  ctx.save();
  ctx.fillStyle = 'rgba(241, 238, 231, 0.94)';
  ctx.font = '600 25px system-ui, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('9:41', 54, 52);

  const barX = SCREEN_CANVAS_W - 146;
  const heights = [8, 12, 16, 20];
  heights.forEach((bh, idx) => {
    ctx.fillStyle = idx < 3 ? 'rgba(241, 238, 231, 0.94)' : 'rgba(241, 238, 231, 0.4)';
    drawRoundedRectPath(ctx, barX + idx * 9, 60 - bh, 5, bh, 2);
    ctx.fill();
  });

  ctx.strokeStyle = 'rgba(241, 238, 231, 0.72)';
  ctx.lineWidth = 2.5;
  drawRoundedRectPath(ctx, SCREEN_CANVAS_W - 94, 41, 42, 20, 6);
  ctx.stroke();
  ctx.fillStyle = 'rgba(241, 238, 231, 0.94)';
  drawRoundedRectPath(ctx, SCREEN_CANVAS_W - 90, 45, 30, 12, 3);
  ctx.fill();

  // Dynamic Island pill & front sapphire camera lens reflection matching iPhone 14 Pro hardware
  const pillW = 228;
  const pillH = 56;
  const pillX = (SCREEN_CANVAS_W - pillW) / 2;
  const pillY = 23;
  ctx.fillStyle = '#030305';
  drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const lensX = pillX + pillW - 34;
  const lensY = pillY + pillH / 2;
  ctx.fillStyle = '#080c18';
  ctx.beginPath();
  ctx.arc(lensX, lensY, 13, 0, Math.PI * 2);
  ctx.fill();
  const lensGlint = ctx.createRadialGradient(lensX - 3, lensY - 3, 1, lensX, lensY, 11);
  lensGlint.addColorStop(0, 'rgba(130, 175, 255, 0.55)');
  lensGlint.addColorStop(0.55, 'rgba(30, 50, 110, 0.24)');
  lensGlint.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = lensGlint;
  ctx.beginPath();
  ctx.arc(lensX, lensY, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws full-screen real-world Instagram proof images inside the OLED viewport with zero nested
 * sub-card chrome or duplicate stats inside the screen.
 */
function renderFullBleedReelCanvas(
  ctx: CanvasRenderingContext2D,
  profiles: ClientProofProfile[],
  images: Array<HTMLImageElement | null>,
  scrollIndex: number
): void {
  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, SCREEN_CANVAS_W, SCREEN_CANVAS_H);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, STATUS_SAFE_TOP - 8, SCREEN_CANVAS_W, SCREEN_CANVAS_H - (STATUS_SAFE_TOP - 8));
  ctx.clip();

  const baseTop = Math.round(STATUS_SAFE_TOP - scrollIndex * REEL_STRIDE_H);

  profiles.forEach((profile, index) => {
    const slotTop = baseTop + index * REEL_STRIDE_H;
    if (slotTop >= SCREEN_CANVAS_H || slotTop + REEL_SLOT_H <= STATUS_SAFE_TOP - 8) {
      return;
    }

    const img = images[index];
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, slotTop, SCREEN_CANVAS_W, REEL_SLOT_H);
    ctx.clip();

    if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
      // Pure OLED black glass surround with zero grey fill
      ctx.fillStyle = '#050508';
      ctx.fillRect(0, slotTop, SCREEN_CANVAS_W, REEL_SLOT_H);

      // Trim only the bottom Instagram tab bar and fill the OLED slot seamlessly using cover math
      const srcX = 0;
      const srcW = img.naturalWidth;
      const srcY = Math.round(img.naturalHeight * 0.01);
      const srcH = Math.max(1, Math.round(img.naturalHeight * 0.92));

      const scale = Math.max(SCREEN_CANVAS_W / srcW, REEL_SLOT_H / srcH);
      const drawW = Math.ceil(srcW * scale);
      const drawH = Math.ceil(srcH * scale);
      const drawX = Math.floor((SCREEN_CANVAS_W - drawW) * 0.5);
      const drawY = slotTop;

      ctx.drawImage(img, srcX, srcY, srcW, srcH, drawX, drawY, drawW, drawH);
    } else {
      ctx.fillStyle = '#0e0e13';
      ctx.fillRect(0, slotTop, SCREEN_CANVAS_W, REEL_SLOT_H);
      ctx.fillStyle = 'rgba(241, 238, 231, 0.55)';
      ctx.font = '600 28px system-ui, sans-serif';
      ctx.fillText(profile.clientName, 56, slotTop + REEL_SLOT_H / 2);
    }

    ctx.restore();
  });

  ctx.restore();

  // Top dark status gradient backing so scrolled content glides smoothly beneath Dynamic Island
  const topScrim = ctx.createLinearGradient(0, 0, 0, STATUS_SAFE_TOP + 22);
  topScrim.addColorStop(0, 'rgba(3, 3, 5, 1)');
  topScrim.addColorStop(0.75, 'rgba(3, 3, 5, 0.92)');
  topScrim.addColorStop(1, 'rgba(3, 3, 5, 0)');
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, SCREEN_CANVAS_W, STATUS_SAFE_TOP + 22);

  drawStatusOverlay(ctx);
}

/**
 * Geometrically detects front display glass vs rear protruding camera island on single-mesh
 * or multi-mesh iPhone GLB files so display facing and recessed Z plane calibrate automatically.
 */
function orientAndMeasurePhoneRoot(root: THREE.Object3D): CalibratedScreenGeometry {
  root.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(root);
  const rawSize = new THREE.Vector3();
  rawBox.getSize(rawSize);

  // 1. Align longest axis along +Y and thinnest axis along Z
  if (rawSize.z > rawSize.y && rawSize.z >= rawSize.x) {
    root.rotation.x = Math.PI / 2;
  } else if (rawSize.x > rawSize.y && rawSize.x >= rawSize.z) {
    root.rotation.z = Math.PI / 2;
  }
  root.updateMatrixWorld(true);

  const midBox = new THREE.Box3().setFromObject(root);
  const midSize = new THREE.Vector3();
  const midCenter = new THREE.Vector3();
  midBox.getSize(midSize);
  midBox.getCenter(midCenter);

  // Center before symmetry/camera inspection
  root.position.sub(midCenter);
  root.updateMatrixWorld(true);

  const halfW = midSize.x * 0.5;
  const halfH = midSize.y * 0.5;
  const totalD = Math.max(midSize.z, 0.001);

  const tmpVec = new THREE.Vector3();
  let corePosMaxZ = -Infinity;
  let coreNegMaxZ = -Infinity;
  const corePosZ: number[] = [];
  const coreNegZ: number[] = [];
  let upperPosMaxZ = -Infinity;
  let upperNegMaxZ = -Infinity;
  let meshCount = 0;

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    meshCount += 1;
    const posAttr = obj.geometry?.attributes?.position;
    if (!posAttr) return;

    const stride = Math.max(1, Math.floor(posAttr.count / 12000));
    for (let i = 0; i < posAttr.count; i += stride) {
      tmpVec.fromBufferAttribute(posAttr, i).applyMatrix4(obj.matrixWorld);
      // Lower central band avoids corner camera island while staying inside bezel rails
      if (Math.abs(tmpVec.x) < halfW * 0.58 && tmpVec.y > -halfH * 0.65 && tmpVec.y < -halfH * 0.04) {
        if (tmpVec.z >= 0) {
          corePosZ.push(tmpVec.z);
          if (tmpVec.z > corePosMaxZ) corePosMaxZ = tmpVec.z;
        } else {
          const az = -tmpVec.z;
          coreNegZ.push(az);
          if (az > coreNegMaxZ) coreNegMaxZ = az;
        }
      }
      // Upper zone captures protruding triple-lens camera island on the rear
      if (Math.abs(tmpVec.x) < halfW * 0.78 && tmpVec.y > halfH * 0.22) {
        if (tmpVec.z > upperPosMaxZ) upperPosMaxZ = tmpVec.z;
        if (-tmpVec.z > upperNegMaxZ) upperNegMaxZ = -tmpVec.z;
      }
    }
  });

  corePosZ.sort((a, b) => a - b);
  coreNegZ.sort((a, b) => a - b);
  const posFlatZ = corePosZ.length > 0 ? corePosZ[Math.floor(corePosZ.length * 0.85)] : corePosMaxZ;
  const negFlatZ = coreNegZ.length > 0 ? coreNegZ[Math.floor(coreNegZ.length * 0.85)] : coreNegMaxZ;

  const posBumpExtent = upperPosMaxZ - posFlatZ;
  const negBumpExtent = upperNegMaxZ - negFlatZ;

  // Rear face exhibits pronounced camera ring bump extending beyond flat glass; flip if facing +Z
  if (posBumpExtent > negBumpExtent + totalD * 0.03) {
    root.rotation.y += Math.PI;
    root.updateMatrixWorld(true);
  }

  // Uniformly scale to calibrated PHONE_WORLD_HEIGHT and re-center accurately
  const scaleBox = new THREE.Box3().setFromObject(root);
  const scaleSize = new THREE.Vector3();
  const scaleCenter = new THREE.Vector3();
  scaleBox.getSize(scaleSize);
  scaleBox.getCenter(scaleCenter);

  const uniformScale = PHONE_WORLD_HEIGHT / (scaleSize.y > 0.001 ? scaleSize.y : 1);
  root.scale.multiplyScalar(uniformScale);
  root.position.sub(scaleCenter).multiplyScalar(uniformScale);
  root.updateMatrixWorld(true);

  const finalBox = new THREE.Box3().setFromObject(root);
  const finalSize = new THREE.Vector3();
  const finalCenter = new THREE.Vector3();
  finalBox.getSize(finalSize);
  finalBox.getCenter(finalCenter);

  // Find true front coplanar display glass Z after normalization so OLED sits neatly inside bezel rim
  const frontSamples: number[] = [];
  const fHalfW = finalSize.x * 0.5;
  const fHalfH = finalSize.y * 0.5;
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const posAttr = obj.geometry?.attributes?.position;
    if (!posAttr) return;
    const stride = Math.max(1, Math.floor(posAttr.count / 12000));
    for (let i = 0; i < posAttr.count; i += stride) {
      tmpVec.fromBufferAttribute(posAttr, i).applyMatrix4(obj.matrixWorld);
      if (
        tmpVec.z > 0 &&
        Math.abs(tmpVec.x - finalCenter.x) < fHalfW * 0.52 &&
        Math.abs(tmpVec.y - finalCenter.y) < fHalfH * 0.62
      ) {
        frontSamples.push(tmpVec.z);
      }
    }
  });
  frontSamples.sort((a, b) => a - b);
  const detectedGlassZ =
    frontSamples.length > 0
      ? frontSamples[Math.floor(frontSamples.length * 0.88)]
      : finalBox.max.z;

  // Match real iPhone 14 Pro inner OLED glass cavity bezel-to-bezel inside titanium frame
  return {
    frontPlaneZ: detectedGlassZ + 0.0025,
    width: finalSize.x * 0.896,
    height: finalSize.y * 0.95,
    centerX: finalCenter.x,
    centerY: finalCenter.y,
    meshCount,
  };
}

export const IPhoneShowcase3D: React.FC<IPhoneShowcase3DProps> = ({
  profiles,
  activeIndex,
  scrollProgressRef,
  isDesktop = true,
  reduceMotion,
  onSelectProfile,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeIndexRef = useRef<number>(activeIndex);
  const isDesktopRef = useRef<boolean>(isDesktop);
  const reduceMotionRef = useRef<boolean>(reduceMotion);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isVisibleRef = useRef<boolean>(true);
  const dirtyRedrawRef = useRef<(() => void) | null>(null);

  const [renderMode, setRenderMode] = useState<RenderMode>('loading');
  const [glbMeshCount, setGlbMeshCount] = useState<number>(0);
  const [errorReason, setErrorReason] = useState<string>('');

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    dirtyRedrawRef.current?.();
  }, [activeIndex]);

  useEffect(() => {
    isDesktopRef.current = isDesktop;
    dirtyRedrawRef.current?.();
  }, [isDesktop]);

  useEffect(() => {
    reduceMotionRef.current = reduceMotion;
    dirtyRedrawRef.current?.();
  }, [reduceMotion]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        isVisibleRef.current = visible;
        if (visible) dirtyRedrawRef.current?.();
      },
      { threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const canvasEl = canvasRef.current;
    const containerEl = containerRef.current;
    if (!canvasEl || !containerEl) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'WebGL initialization failed';
      console.error('[IPhoneShowcase3D] WebGL init error:', err);
      queueMicrotask(() => {
        if (!disposed) {
          setErrorReason(msg);
          setRenderMode('error');
        }
      });
      return () => {
        disposed = true;
      };
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(25, 1, 0.1, 100);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.045);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.85;

    // Clean studio key + rim lighting for crisp outer titanium frame highlights
    const keyLight = new THREE.DirectionalLight(0xfff8f2, 1.85);
    keyLight.position.set(-4.2, 5.8, 6.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe6eeff, 1.15);
    rimLight.position.set(4.5, 3.2, -1.8);
    scene.add(rimLight);

    const softFill = new THREE.DirectionalLight(0xffffff, 0.22);
    softFill.position.set(0, 1.5, 5.5);
    scene.add(softFill);

    // Offscreen OLED feed canvas + Three.js texture
    const feedCanvas = document.createElement('canvas');
    feedCanvas.width = SCREEN_CANVAS_W;
    feedCanvas.height = SCREEN_CANVAS_H;
    const feedCtx = feedCanvas.getContext('2d');

    const loadedImages: Array<HTMLImageElement | null> = profiles.map(() => null);
    let smoothScrollIndex = activeIndexRef.current;

    const reelTexture = new THREE.CanvasTexture(feedCanvas);
    reelTexture.colorSpace = THREE.SRGBColorSpace;
    reelTexture.minFilter = THREE.LinearMipmapLinearFilter;
    reelTexture.magFilter = THREE.LinearFilter;
    reelTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    reelTexture.flipY = true;

    let staticDirty = true;
    dirtyRedrawRef.current = () => {
      staticDirty = true;
    };

    const redrawFeed = () => {
      if (!feedCtx || disposed) return;
      renderFullBleedReelCanvas(feedCtx, profiles, loadedImages, smoothScrollIndex);
      reelTexture.needsUpdate = true;
      staticDirty = true;
    };

    profiles.forEach((profile, idx) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (disposed) return;
        loadedImages[idx] = img;
        redrawFeed();
      };
      img.src = profile.imageUrl;
    });

    redrawFeed();

    const phonePivot = new THREE.Group();
    scene.add(phonePivot);

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(LOCAL_DRACO_PATH);
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);
    gltfLoader.setMeshoptDecoder(MeshoptDecoder);

    const createdDisposables: Array<{ dispose: () => void }> = [
      reelTexture,
      envTarget,
      pmremGenerator,
      roomEnv,
    ];
    let loadedModelRoot: THREE.Object3D | null = null;
    let modelLoaded = false;

    let lastCanvasW = 0;
    let lastCanvasH = 0;

    const updateSize = () => {
      if (!renderer || !containerEl) return;
      const rect = containerEl.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      if (w === lastCanvasW && h === lastCanvasH) return;
      lastCanvasW = w;
      lastCanvasH = h;
      const aspect = w / h;

      renderer.setSize(w, h, false);
      camera.aspect = aspect;

      // Frame upper ~88% of phone so profile header, highlights, and Reels grid sit inside screen while bottom chin crops off
      const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const minZForWidth = 3.55 / (aspect * tanHalf * 2);
      const camZ = Math.max(12.2, minZForWidth);
      camera.position.set(0, 0.1, camZ);
      camera.lookAt(0, 0.06, 0);

      const visibleHeight = 2 * camZ * tanHalf;
      const desiredTopY = visibleHeight * 0.5 - visibleHeight * 0.055;
      phonePivot.position.y = desiredTopY - PHONE_WORLD_HEIGHT * 0.5;
      phonePivot.position.x = w >= 480 ? -0.18 : 0;

      camera.updateProjectionMatrix();
      staticDirty = true;
    };

    updateSize();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => updateSize()) : null;
    resizeObserver?.observe(containerEl);

    gltfLoader.load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;
        const root = gltf.scene;
        loadedModelRoot = root;

        const screenGeoMeta = orientAndMeasurePhoneRoot(root);
        phonePivot.add(root);

        // Zero specular shine on OLED screen itself so profile images render pure and crystal-clear,
        // while keeping chassis bezel metallic reflections intact.
        const screenMaterial = new THREE.MeshBasicMaterial({
          map: reelTexture,
          toneMapped: false,
        });
        createdDisposables.push(screenMaterial);

        const paneGeom = createRoundedScreenGeometry(
          screenGeoMeta.width,
          screenGeoMeta.height,
          screenGeoMeta.width * 0.132
        );
        createdDisposables.push(paneGeom);

        const screenOverlay = new THREE.Mesh(paneGeom, screenMaterial);
        screenOverlay.position.set(
          screenGeoMeta.centerX,
          screenGeoMeta.centerY,
          screenGeoMeta.frontPlaneZ
        );
        phonePivot.add(screenOverlay);

        modelLoaded = true;
        staticDirty = true;
        setGlbMeshCount(screenGeoMeta.meshCount);
        setRenderMode('webgl');
      },
      undefined,
      (err) => {
        if (disposed) return;
        const msg = err instanceof Error ? err.message : 'Failed to load iPhone GLB';
        console.error('[IPhoneShowcase3D] GLB load error:', err);
        setErrorReason(msg);
        setRenderMode('error');
      }
    );

    const handlePointerMove = (e: PointerEvent) => {
      if (reduceMotionRef.current || !containerEl) return;
      const rect = containerEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handlePointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    containerEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    containerEl.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    let rafId = 0;
    let lastFrameNow = performance.now();
    const timer = new THREE.Timer();
    timer.connect(document);

    const renderLoop = (now: number) => {
      if (disposed) return;
      rafId = window.requestAnimationFrame(renderLoop);

      timer.update(now);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameNow) / 1000));
      lastFrameNow = now;

      if (!isVisibleRef.current || document.hidden || !modelLoaded || !renderer) return;

      const maxIdx = Math.max(0, profiles.length - 1);
      const scrollIdx = isDesktopRef.current
        ? scrollProgressRef.current * maxIdx
        : activeIndexRef.current;

      if (reduceMotionRef.current) {
        if (Math.abs(smoothScrollIndex - activeIndexRef.current) > 0.001) {
          smoothScrollIndex = activeIndexRef.current;
          redrawFeed();
          staticDirty = true;
        }
        if (staticDirty) {
          phonePivot.rotation.set(0.015, 0.04, 0);
          renderer.render(scene, camera);
          staticDirty = false;
        }
        return;
      }

      const prevScroll = smoothScrollIndex;
      // Tightly track SmoothScrollProvider's easeInOutQuart curve while keeping sub-frame motion silky
      const scrollAlpha = 1 - Math.exp(-dt * 14);
      smoothScrollIndex += (scrollIdx - smoothScrollIndex) * scrollAlpha;
      if (Math.abs(smoothScrollIndex - scrollIdx) < 0.0005) {
        smoothScrollIndex = scrollIdx;
      }
      if (Math.abs(smoothScrollIndex - prevScroll) > 0.0004) {
        redrawFeed();
      }

      const t = timer.getElapsed();
      const targetRotY = 0.045 + pointerRef.current.x * 0.11 + Math.sin(t * 0.55) * 0.018;
      const targetRotX = 0.015 + pointerRef.current.y * 0.055 + Math.cos(t * 0.7) * 0.01;
      const tiltAlpha = 1 - Math.exp(-dt * 5.0);
      phonePivot.rotation.y += (targetRotY - phonePivot.rotation.y) * tiltAlpha;
      phonePivot.rotation.x += (targetRotX - phonePivot.rotation.x) * tiltAlpha;

      renderer.render(scene, camera);
      staticDirty = false;
    };

    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      disposed = true;
      dirtyRedrawRef.current = null;
      window.cancelAnimationFrame(rafId);
      timer.dispose();
      resizeObserver?.disconnect();
      containerEl.removeEventListener('pointermove', handlePointerMove);
      containerEl.removeEventListener('pointerleave', handlePointerLeave);

      if (loadedModelRoot) {
        loadedModelRoot.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              if (!m) return;
              Object.values(m).forEach((val) => {
                if (val && typeof val === 'object' && 'isTexture' in val) {
                  (val as THREE.Texture).dispose();
                }
              });
              m.dispose();
            });
          }
        });
      }

      createdDisposables.forEach((item) => item.dispose());
      dracoLoader.dispose();
      renderer?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profiles]);

  const activeProfile = profiles[activeIndex] ?? profiles[0];

  return (
    <div
      ref={containerRef}
      data-testid="proof-iphone-stage"
      data-render-mode={renderMode}
      data-glb-mesh-count={String(glbMeshCount)}
      data-model-error={errorReason}
      className="relative w-full h-full overflow-hidden select-none"
    >
      {/* Hardware 3D WebGL GLB Canvas */}
      <canvas
        ref={canvasRef}
        aria-label="3D iPhone 14 Pro showcasing verified client Instagram Reels"
        className={`w-full h-full block transition-opacity duration-300 ${
          renderMode === 'webgl' ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Minimal Dark Studio Loading State while 15.35MB GLB initializes */}
      {renderMode === 'loading' && (
        <div
          aria-live="polite"
          className="absolute inset-0 flex items-end justify-start pl-6 sm:pl-10 pb-12 pointer-events-none"
        >
          <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-[#18181c]/90 border border-white/10">
            <span className="w-2 h-2 rounded-full bg-[#FF8B4D] animate-pulse" />
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#F1EEE7]/70">
              Loading 3D iPhone Model…
            </span>
          </div>
        </div>
      )}

      {/* Clean Diagnostic Error Fallback if WebGL or GLB fails */}
      {renderMode === 'error' && activeProfile && (
        <div className="absolute inset-x-0 bottom-0 top-[10%] flex items-end justify-start px-4 sm:px-6 pointer-events-auto">
          <div className="w-[min(88%,360px)] h-[92%] rounded-t-[36px] overflow-hidden border border-white/15 border-b-0 bg-[#0d0d10] p-3 flex flex-col">
            <div className="flex items-center justify-between px-2 pb-2 font-mono text-[10px] text-[#F1EEE7]/55 uppercase tracking-wider">
              <span>{activeProfile.handle}</span>
              <span className="text-[#FF8B4D]">{activeProfile.primaryStat}</span>
            </div>
            <button
              type="button"
              onClick={() => onSelectProfile?.(activeIndex)}
              className="relative flex-1 min-h-0 w-full rounded-[24px] overflow-hidden bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8B4D]"
            >
              <NextImage
                src={activeProfile.imageUrl}
                alt={`${activeProfile.clientName} Instagram proof`}
                fill
                sizes="360px"
                className="object-contain"
              />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default IPhoneShowcase3D;
