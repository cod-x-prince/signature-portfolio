import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WorkItem } from '../content/work';

interface FilmSelectorProps {
  items: WorkItem[];
  defaultSelected?: number;
  onSelect?: (index: number) => void;
}

export const FilmSelector: React.FC<FilmSelectorProps> = ({
  items,
  defaultSelected = 0,
  onSelect,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(defaultSelected);
  const [dir, setDir] = useState(1);
  const [isAudioActive, setIsAudioActive] = useState(false);
  const [isInfoExpanded, setIsInfoExpanded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const list = items && items.length > 0 ? items : [];
  const M = list.length;
  const activeProject = list[selectedIndex] || list[0];

  // Selection change handler with direction calculation
  const handleSelect = (idx: number) => {
    if (idx === selectedIndex || idx < 0 || idx >= M) return;

    let delta = idx - selectedIndex;
    if (delta > M / 2) delta -= M;
    if (delta < -M / 2) delta += M;
    setDir(Math.sign(delta) || 1);

    // Reset video state strictly: muted = true, currentTime = 0
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      videoRef.current.muted = true;
    }

    setHasError(false);
    setIsAudioActive(false);
    setIsInfoExpanded(false);
    setSelectedIndex(idx);

    if (onSelect) {
      onSelect(idx);
    }
  };

  // Autoplay muted when active project updates
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    v.currentTime = 0;
    v.muted = true;
    setIsAudioActive(false);

    v.play().catch(() => {});
  }, [selectedIndex]);

  // Audio badge click handler (ONLY the badge toggles audio)
  const toggleAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v || hasError) return;

    if (!isAudioActive) {
      v.muted = false;
      setIsAudioActive(true);
      v.play().catch(() => {});
    } else {
      v.muted = true;
      setIsAudioActive(false);
    }
  };

  // Film transport transition variants
  const filmTransportVariants = {
    enter: (d: number) => ({
      x: d * 50,
      rotate: d * 1.5,
      opacity: 0,
      scale: 0.985,
    }),
    center: {
      x: 0,
      rotate: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (d: number) => ({
      x: -d * 50,
      rotate: -d * 1.5,
      opacity: 0,
      scale: 0.985,
    }),
  };

  // Shallow curved trigonometric arc position for numbered buttons
  // Renders items 01..05 along a subtle arc
  const getNavSlotStyle = (idx: number) => {
    let slot = idx - selectedIndex;
    if (slot > M / 2) slot -= M;
    if (slot < -M / 2) slot += M;

    const angle = slot * 0.18; // shallow angle step (~10.3 degrees)
    const R = 320; // curve radius
    const x = R * Math.sin(angle);
    const y = R * (1 - Math.cos(angle));
    const deg = (angle * 180) / Math.PI;

    return { x, y, deg };
  };

  if (!activeProject) return null;

  return (
    <div className="w-full flex flex-col items-center justify-center space-y-8 select-none">
      
      {/* --- FILM STAGE: Responsive 9:16 Hero Video --- */}
      <div className="relative w-[min(78vw,290px)] aspect-[9/16] rounded-xl border border-line-dark bg-charcoal-soft shadow-2xl overflow-hidden group">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            key={activeProject.id}
            custom={dir}
            variants={filmTransportVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 w-full h-full bg-charcoal-soft"
          >
            {!hasError ? (
              <video
                ref={videoRef}
                src={activeProject.videoUrl}
                poster={activeProject.posterUrl}
                playsInline
                muted
                loop
                preload="auto"
                onError={() => setHasError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                src={activeProject.posterUrl}
                alt={activeProject.title}
                className="w-full h-full object-cover"
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Top-Right Dedicated Audio Toggle Badge */}
        <button
          type="button"
          onClick={toggleAudio}
          data-cursor="audio"
          className="absolute top-3.5 right-3.5 z-30 font-sans text-[10px] font-semibold tracking-wider uppercase text-off-white/80 bg-charcoal/80 px-3 py-1 rounded-full border border-line-dark backdrop-blur-md transition-all hover:bg-charcoal hover:border-off-white/40 cursor-pointer shadow-lg"
        >
          {isAudioActive ? 'AUDIO ACTIVE' : 'MUTED · TAP FOR AUDIO'}
        </button>
      </div>

      {/* --- FILM METADATA: Minimal Default State --- */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`meta-${activeProject.id}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="w-full max-w-xl text-center space-y-2 px-4"
        >
          {/* Category Tag */}
          <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-off-white/50">
            {activeProject.genre.toUpperCase()}
          </div>

          {/* Project Title */}
          <h3 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-off-white">
            {activeProject.title}
          </h3>

          {/* Short Context Line */}
          <p className="font-sans text-xs text-off-white/70">
            {activeProject.format} · {activeProject.role}
          </p>

          {/* Summary */}
          <p className="font-sans text-xs text-off-white/60 max-w-md mx-auto pt-1 leading-relaxed">
            {activeProject.summary}
          </p>

          {/* Progressive Info Toggle Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setIsInfoExpanded(!isInfoExpanded)}
              className="font-mono text-[11px] uppercase tracking-wider text-off-white/60 hover:text-off-white transition-colors cursor-pointer border border-line-dark px-3 py-1.5 rounded hover:border-off-white/30"
            >
              {isInfoExpanded ? 'CLOSE INFO ←' : 'CLICK FOR MORE INFO →'}
            </button>
          </div>

          {/* Progressive Info Drawer */}
          <AnimatePresence>
            {isInfoExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden pt-4 mt-3 border-t border-line-dark/40 grid grid-cols-1 md:grid-cols-2 gap-4 text-left text-xs"
              >
                <div className="bg-charcoal-soft/40 p-3.5 rounded border border-line-dark/30">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-off-white/40 block mb-1">
                    MY ROLE
                  </span>
                  <p className="font-sans text-off-white/80 leading-relaxed">
                    {activeProject.role}
                  </p>
                </div>

                <div className="bg-charcoal-soft/40 p-3.5 rounded border border-line-dark/30">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-off-white/40 block mb-1">
                    CREATIVE APPROACH
                  </span>
                  <p className="font-sans text-off-white/80 leading-relaxed">
                    {activeProject.approach}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      {/* --- FILM NAVIGATION: Shallow Curved Numbered Rail (01..05) --- */}
      <div className="relative w-full h-20 flex justify-center items-center overflow-hidden pt-2">
        <div className="relative w-72 h-16 flex items-center justify-center">
          {list.map((item, idx) => {
            const isActive = idx === selectedIndex;
            const { x, y, deg } = getNavSlotStyle(idx);
            const numStr = `0${idx + 1}`;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(idx)}
                style={{
                  transform: `translate(${x}px, ${y}px) rotate(${deg}deg)`,
                  transformOrigin: 'center',
                }}
                className="absolute transition-transform duration-300 ease-out cursor-pointer group focus:outline-none"
              >
                <div
                  style={{ transform: `rotate(${-deg}deg)` }}
                  className={`flex flex-col items-center justify-center transition-all duration-300 ${
                    isActive ? 'scale-110' : 'scale-90 hover:scale-100 opacity-50 hover:opacity-80'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-mono text-xs font-semibold transition-all duration-300 border ${
                      isActive
                        ? 'bg-off-white text-charcoal border-off-white shadow-lg ring-4 ring-off-white/10'
                        : 'bg-charcoal-soft text-off-white/70 border-line-dark group-hover:border-off-white/40'
                    }`}
                  >
                    {numStr}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FilmSelector;
