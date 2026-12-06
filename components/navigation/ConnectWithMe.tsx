"use client";

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useIsClient } from '@/hooks/useIsClient';
import { siteConfig } from '@/content/site';
import { notifyConnectState } from './useConnectState';

interface ConnectWithMeProps {
  variant?: 'line-nav' | 'header' | 'standalone';
  surface?: 'dark' | 'light';
  className?: string;
}

export const ConnectWithMe: React.FC<ConnectWithMeProps> = ({
  variant = 'line-nav',
  surface = 'dark',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquiryStatus, setInquiryStatus] = useState<string | null>(null);
  const mounted = useIsClient();

  const containerRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const handleOpen = () => {
    setIsOpen(true);
    setShowInquiryForm(false);
    setInquiryStatus(null);
    notifyConnectState(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setShowInquiryForm(false);
    setInquiryStatus(null);
    notifyConnectState(false);
    setTimeout(() => {
      triggerButtonRef.current?.focus();
    }, 50);
  };

  // Keyboard accessibility: Escape to close & initial focus management
  useEffect(() => {
    if (!isOpen) return;

    const focusTimer = setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        dialogRef.current &&
        !dialogRef.current.contains(target) &&
        containerRef.current &&
        !containerRef.current.contains(target)
      ) {
        handleClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen]);

  // Handle direct inquiry form submission
  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName.trim() || !inquiryEmail.trim() || !inquiryMessage.trim()) {
      setInquiryStatus('Please fill in your name, email, and project idea.');
      return;
    }

    setInquiryStatus('Opening your email client with your details...');

    const subject = encodeURIComponent(`Project Inquiry: ${inquiryName}`);
    const body = encodeURIComponent(
      `Name: ${inquiryName}\nEmail: ${inquiryEmail}\n\nProject Overview:\n${inquiryMessage}\n\nSent from parmbeeredits.com inquiry modal.`
    );
    window.location.href = `mailto:${siteConfig.contactEmail}?subject=${subject}&body=${body}`;

    setTimeout(() => {
      handleClose();
    }, 1200);
  };

  return (
    <div ref={containerRef} className={`relative select-none ${className}`}>
      {/* ── TRIGGER BUTTON VARIANTS ── */}
      {variant === 'line-nav' && (
        <button
          ref={triggerButtonRef}
          type="button"
          onClick={handleOpen}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-label="Connect With Me"
          data-cursor="open"
          className={`group relative flex items-center justify-end py-1.5 px-3.5 rounded-full border backdrop-blur-sm transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 ${
            surface === 'light'
              ? 'border-[rgba(21,21,21,0.18)] hover:border-[#151515] bg-[#EAE6DE]/90 hover:bg-[#F1EEE7] text-[#151515] focus-visible:ring-[#151515]'
              : 'border-[rgba(247,246,242,0.16)] hover:border-[rgba(247,246,242,0.45)] bg-[#181818]/80 hover:bg-[#1F1F1F] text-[#F1EEE7] focus-visible:ring-[#F1EEE7]'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF8B4D] group-hover:scale-125 transition-transform" />
            <span
              className={`font-mono text-[10px] tracking-[0.2em] uppercase transition-colors ${
                surface === 'light'
                  ? 'text-[#151515]/80 group-hover:text-[#151515]'
                  : 'text-[#F1EEE7]/80 group-hover:text-[#F1EEE7]'
              }`}
            >
              CONNECT
            </span>
          </div>
        </button>
      )}

      {variant === 'header' && (
        <button
          ref={triggerButtonRef}
          type="button"
          onClick={handleOpen}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className="rounded-full border border-line-dark px-4 py-1.5 font-sans text-xs uppercase tracking-widest text-off-white hover:border-off-white transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-off-white"
        >
          Connect
        </button>
      )}

      {variant === 'standalone' && (
        <button
          ref={triggerButtonRef}
          type="button"
          onClick={handleOpen}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className="rounded-full border border-[rgba(247,246,242,0.18)] bg-[#181818] px-5 py-2 font-sans text-xs uppercase tracking-widest text-[#F1EEE7] hover:border-[#F1EEE7]/60 hover:bg-[#1F1F1F] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F1EEE7]"
        >
          Connect With Me
        </button>
      )}

      {/* ── PORTALED FULL-SCREEN DIALOG ── */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <div
                className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
                role="dialog"
                aria-modal="true"
                aria-labelledby="connect-dialog-title"
              >
                {/* Backdrop Blur */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-0 bg-black/80 backdrop-blur-md"
                  onClick={handleClose}
                />

                {/* Dialog Body */}
                <motion.div
                  ref={dialogRef}
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="relative w-full max-w-lg overflow-hidden rounded-xl bg-[#181818] border border-[rgba(247,246,242,0.14)] shadow-2xl p-6 sm:p-8 text-[#F1EEE7]"
                >
                  {/* Header */}
                  <div className="flex items-center justify-between pb-6 border-b border-white/10">
                    <div>
                      <h2 id="connect-dialog-title" className="font-display text-xl font-bold tracking-tight">
                        PARMBEER SINGH
                      </h2>
                      <span className="font-mono text-xs uppercase tracking-widest text-white/50">
                        PRIVATE INQUIRY & BOOKING
                      </span>
                    </div>
                    <button
                      ref={closeButtonRef}
                      type="button"
                      onClick={handleClose}
                      aria-label="Close dialog"
                      className="min-w-[44px] min-h-[44px] rounded-full border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors text-white/70 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      ✕
                    </button>
                  </div>

                  {/* Channel Selection or Form */}
                  {!showInquiryForm ? (
                    <div className="py-6 space-y-4">
                      <p className="font-serif italic text-base text-white/80 leading-relaxed">
                        &ldquo;I only take on a select number of partnerships to guarantee intense editorial focus. Choose your preferred channel below.&rdquo;
                      </p>

                      <div className="space-y-3 pt-2">
                        {/* 1. Direct Cal.com Booking */}
                        <a
                          href={siteConfig.bookingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-center justify-between p-4 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all cursor-pointer"
                        >
                          <div>
                            <span className="block font-sans text-sm font-semibold tracking-wide text-white">
                              Direct Calendar Booking
                            </span>
                            <span className="block font-mono text-[11px] text-white/50">
                              Schedule a 20-min strategy & visual alignment call
                            </span>
                          </div>
                          <span className="text-white/40 group-hover:text-white transition-colors">↗</span>
                        </a>

                        {/* 2. Direct Inquiry Form Trigger */}
                        <button
                          type="button"
                          onClick={() => setShowInquiryForm(true)}
                          className="w-full text-left group flex items-center justify-between p-4 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all cursor-pointer"
                        >
                          <div>
                            <span className="block font-sans text-sm font-semibold tracking-wide text-white">
                              Send Direct Project Inquiry
                            </span>
                            <span className="block font-mono text-[11px] text-white/50">
                              Write directly to my personal desk inbox
                            </span>
                          </div>
                          <span className="text-white/40 group-hover:text-white transition-colors">→</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Embedded Direct Inquiry Form */
                    <form onSubmit={handleInquirySubmit} className="py-6 space-y-4">
                      <div>
                        <label htmlFor="inquiry-name" className="block font-mono text-xs uppercase tracking-wider text-white/60 mb-1">
                          Your Name
                        </label>
                        <input
                          id="inquiry-name"
                          type="text"
                          required
                          value={inquiryName}
                          onChange={(e) => setInquiryName(e.target.value)}
                          placeholder="e.g. Alex Vance"
                          className="w-full px-3.5 py-2.5 rounded-md bg-black/40 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-white/40 font-sans text-sm"
                        />
                      </div>

                      <div>
                        <label htmlFor="inquiry-email" className="block font-mono text-xs uppercase tracking-wider text-white/60 mb-1">
                          Email Address
                        </label>
                        <input
                          id="inquiry-email"
                          type="email"
                          required
                          value={inquiryEmail}
                          onChange={(e) => setInquiryEmail(e.target.value)}
                          placeholder="alex@company.com"
                          className="w-full px-3.5 py-2.5 rounded-md bg-black/40 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-white/40 font-sans text-sm"
                        />
                      </div>

                      <div>
                        <label htmlFor="inquiry-msg" className="block font-mono text-xs uppercase tracking-wider text-white/60 mb-1">
                          Project Context / Ambition
                        </label>
                        <textarea
                          id="inquiry-msg"
                          required
                          rows={3}
                          value={inquiryMessage}
                          onChange={(e) => setInquiryMessage(e.target.value)}
                          placeholder="Briefly describe what you are looking to communicate or build..."
                          className="w-full px-3.5 py-2.5 rounded-md bg-black/40 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-white/40 font-sans text-sm resize-none"
                        />
                      </div>

                      {inquiryStatus && (
                        <p className="font-mono text-xs text-[#EAE6DE]">{inquiryStatus}</p>
                      )}

                      <div className="flex items-center justify-between pt-2">
                        <button
                          type="button"
                          onClick={() => setShowInquiryForm(false)}
                          className="font-mono text-xs uppercase tracking-wider text-[#F1EEE7]/50 hover:text-[#F1EEE7] transition-colors cursor-pointer"
                        >
                          ← Back to Channels
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 rounded-full bg-[#F1EEE7] text-[#151515] font-sans text-xs font-semibold tracking-wider uppercase hover:bg-[#EAE6DE] transition-colors cursor-pointer"
                        >
                          Send Inquiry
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Footer */}
                  <div className="pt-4 border-t border-white/10 flex items-center justify-between font-mono text-[10px] text-white/40 uppercase tracking-widest">
                    <span>Direct: {siteConfig.contactEmail}</span>
                    <span>Response within 24h</span>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};

export default ConnectWithMe;
