import React, { useState, useRef, useEffect } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { featuredWork } from '../content/work';

export const HeroShowreel: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  // Hero scroll choreography
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);
  const mediaX = useTransform(scrollYProgress, [0, 1], [0, -20]);

  const togglePlayback = () => {
    if (!videoRef.current || hasError) return;

    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.muted = false;
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => {
            if (videoRef.current) {
              videoRef.current.muted = true;
              videoRef.current.play();
              setIsPlaying(true);
            }
          });
      }
    }
  };

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
  }, []);

  return (
    <motion.section
      ref={sectionRef}
      initial={shouldReduceMotion ? { y: 0 } : { y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
      className="relative min-h-[85vh] w-full bg-charcoal px-6 py-16 md:px-16 flex flex-col justify-center items-center overflow-hidden"
    >
      {/* Showreel Frame Centered in Clean Space */}
      <motion.div
        style={shouldReduceMotion ? {} : { scale: mediaScale, x: mediaX }}
        className="w-full max-w-5xl"
      >
        <motion.div
          layout
          onClick={togglePlayback}
          data-cursor={isPlaying ? 'pause' : 'play'}
          className={`group relative mx-auto aspect-video w-full overflow-hidden rounded-md border border-line-dark bg-charcoal-soft cursor-pointer shadow-2xl transition-all duration-500 ${
            isPlaying ? 'ring-1 ring-off-white/30' : ''
          }`}
        >
          {!hasError ? (
            <video
              ref={videoRef}
              src={featuredWork.videoUrl}
              poster={featuredWork.posterUrl}
              playsInline
              preload="auto"
              onError={() => setHasError(true)}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            />
          ) : (
            <div className="relative h-full w-full">
              <img
                src={featuredWork.posterUrl}
                alt={featuredWork.title}
                className="h-full w-full object-cover opacity-80"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-charcoal/60 p-6 text-center font-sans text-xs text-off-white/60">
                Showreel video loading · Tap to retry
              </div>
            </div>
          )}

          {/* Resting Overlay Title */}
          {!isPlaying && !hasError && (
            <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-12 bg-gradient-to-t from-charcoal/90 via-charcoal/30 to-transparent pointer-events-none transition-opacity duration-300">
              <span className="font-serif italic text-sm text-off-white/70 mb-2">
                {featuredWork.subtitle}
              </span>
              <h2 className="font-display text-2xl font-bold tracking-tight text-off-white md:text-4xl">
                {featuredWork.title}
              </h2>
            </div>
          )}
        </motion.div>
      </motion.div>
    </motion.section>
  );
};
