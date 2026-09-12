"use client";

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { siteConfig } from '@/content/site';
import { notifyConnectState } from './useConnectState';

interface ConnectWithMeProps {
  variant?: 'line-nav' | 'header' | 'standalone';
  className?: string;
}

export const ConnectWithMe: React.FC<ConnectWithMeProps> = ({
  variant = 'line-nav',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquiryStatus, setInquiryStatus] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    setMounted(true);
  }, []);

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
    // Return keyboard focus to the trigger
    setTimeout(() => {
      triggerButtonRef.current?.focus();
    }, 50);
  };

  // Keyboard accessibility: Escape to close
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Click outside to close (checking both container and dialog portal)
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

    const subject = encodeURIComponent(`Project Inquiry from ${inquiryName.trim()} — Portfolio`);
    const body = encodeURIComponent(
      `Hi Parmbeer,\n\nName: ${inquiryName.trim()}\nEmail: ${inquiryEmail.trim()}\n\nWhat I'm building:\n${inquiryMessage.trim()}\n\nLooking forward to connecting.`
    );

    setTimeout(() => {
      if (typeof window !== 'undefined') {
        window.location.href = `mailto:${siteConfig.contactEmail}?subject=${subject}&body=${body}`;
      }
      setTimeout(() => {
        setInquiryStatus('Email client launched. Looking forward to speaking.');
      }, 800);
    }, 300);
  };

  const dialogContent = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Connect with Parmbeer Singh"
          initial={
            shouldReduceMotion
              ? { opacity: 1 }
              : { opacity: 0, scale: 0.94, y: 12 }
          }
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={
            shouldReduceMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.96, y: 8 }
          }
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className={`z-[100] bg-[#171717] border border-line-dark/50 text-off-white rounded-lg shadow-2xl p-6 sm:p-7 overflow-y-auto ${
            variant === 'line-nav'
              ? 'fixed right-[clamp(24px,3.2vw,56px)] bottom-[clamp(24px,3.5vh,48px)] w-[clamp(330px,26vw,390px)] max-h-[calc(100vh-80px)]'
              : 'fixed inset-x-4 top-20 sm:top-24 max-w-[400px] mx-auto max-h-[calc(100vh-100px)]'
          }`}
          style={{
            isolation: 'isolate',
            mixBlendMode: 'normal',
            transformOrigin: variant === 'line-nav' ? 'bottom right' : 'top center',
          }}
        >
          {/* Header */}
          <div className="flex items-start justify-between border-b border-line-dark/30 pb-4 mb-3">
            <div>
              <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-off-white/40 block mb-1.5">
                START A CONVERSATION
              </span>
              <h3 className="font-sans text-lg sm:text-xl font-semibold tracking-tight text-off-white">
                Connect With Me
              </h3>
              <p className="font-serif italic text-sm text-off-white/70 mt-1">
                Tell me what you're building.
              </p>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={handleClose}
              aria-label="Close connect dialog"
              className="font-mono text-sm text-off-white/40 hover:text-off-white p-1 rounded transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-off-white cursor-pointer"
            >
              ✕
            </button>
          </div>

          {/* Clean Editorial List Options (Zero Numbering, Action-First) */}
          <div className="divide-y divide-line-dark/20">
            {/* Action 1: BOOK A CALL */}
            <a
              href="/api/contact/book"
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="click"
              className="group flex items-center justify-between py-3.5 px-2 -mx-2 rounded transition-colors hover:bg-white/[0.03] block"
            >
              <div>
                <div className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-off-white group-hover:text-off-white">
                  BOOK A CALL
                </div>
                <p className="font-sans text-xs text-off-white/60 pt-0.5">
                  Talk through your project.
                </p>
              </div>
              <span className="font-sans text-sm text-off-white/40 group-hover:text-off-white transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </a>

            {/* Action 2: WHATSAPP */}
            <a
              href="/api/contact/whatsapp"
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="click"
              className="group flex items-center justify-between py-3.5 px-2 -mx-2 rounded transition-colors hover:bg-white/[0.03] block"
            >
              <div>
                <div className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-off-white group-hover:text-off-white">
                  WHATSAPP
                </div>
                <p className="font-sans text-xs text-off-white/60 pt-0.5">
                  Send me a quick message.
                </p>
              </div>
              <span className="font-sans text-sm text-off-white/40 group-hover:text-off-white transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </a>

            {/* Action 3: EMAIL */}
            <a
              href="/api/contact/email"
              data-cursor="email"
              className="group flex items-center justify-between py-3.5 px-2 -mx-2 rounded transition-colors hover:bg-white/[0.03] block"
            >
              <div>
                <div className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-off-white group-hover:text-off-white">
                  EMAIL
                </div>
                <p className="font-sans text-xs text-off-white/60 pt-0.5">
                  Send me an email directly.
                </p>
              </div>
              <span className="font-sans text-sm text-off-white/40 group-hover:text-off-white transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </a>
          </div>

          {/* Quick Project Note Toggle Form */}
          <div className="pt-2 border-t border-line-dark/20">
            {!showInquiryForm ? (
              <button
                type="button"
                onClick={() => setShowInquiryForm(true)}
                className="font-sans text-xs text-off-white/50 hover:text-off-white underline underline-offset-4 transition-colors block text-left py-1 cursor-pointer"
              >
                Or write a quick project note here ↓
              </button>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-2.5 pt-2">
                <div>
                  <label className="font-mono text-[10px] uppercase tracking-wider text-off-white/50 block mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={inquiryName}
                    onChange={(e) => setInquiryName(e.target.value)}
                    placeholder="e.g. Alex Vance"
                    className="w-full rounded bg-charcoal px-3 py-1.5 font-sans text-xs text-off-white placeholder:text-off-white/25 border border-line-dark/60 focus:border-off-white/60 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-mono text-[10px] uppercase tracking-wider text-off-white/50 block mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={inquiryEmail}
                    onChange={(e) => setInquiryEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="w-full rounded bg-charcoal px-3 py-1.5 font-sans text-xs text-off-white placeholder:text-off-white/25 border border-line-dark/60 focus:border-off-white/60 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-mono text-[10px] uppercase tracking-wider text-off-white/50 block mb-1">
                    What are you building?
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    placeholder="Brief description of your business or content goals..."
                    className="w-full rounded bg-charcoal px-3 py-1.5 font-sans text-xs text-off-white placeholder:text-off-white/25 border border-line-dark/60 focus:border-off-white/60 focus:outline-none resize-none"
                  />
                </div>

                {inquiryStatus && (
                  <p className="font-mono text-[11px] text-off-white/80 italic">
                    {inquiryStatus}
                  </p>
                )}

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setShowInquiryForm(false)}
                    className="font-sans text-[11px] text-off-white/40 hover:text-off-white/70 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded bg-off-white px-3.5 py-1.5 font-sans text-xs font-semibold text-charcoal hover:bg-off-white/90 transition-colors cursor-pointer"
                  >
                    Send Note →
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Quiet Footer */}
          <div className="mt-4 pt-3 border-t border-line-dark/30 flex items-center justify-between font-sans text-[10px] text-off-white/40">
            <span>Usually replies within 24 hours.</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div ref={containerRef} className={`relative isolate ${className}`}>
      {/* ── 1. CLOSED STATE: PERSISTENT EDITORIAL CTA TRIGGER ── */}
      <button
        ref={triggerButtonRef}
        type="button"
        onClick={handleOpen}
        data-cursor="click"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label="Connect with Parmbeer Singh"
        className={`group relative inline-flex items-center gap-2 font-sans text-xs tracking-[0.22em] font-semibold text-off-white/80 hover:text-off-white transition-all uppercase py-2 px-3 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-off-white/50 cursor-pointer rounded ${
          isOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <span>CONNECT WITH ME</span>
        <span className="inline-block transition-transform duration-300 group-hover:translate-x-1 text-off-white/60 group-hover:text-off-white">
          →
        </span>
        <span className="absolute bottom-1 left-3 right-3 h-px bg-off-white/20 transition-all duration-300 group-hover:bg-off-white/60" />
      </button>

      {/* ── 2. OPEN STATE: PORTALED VIEWPORT-AWARE EDITORIAL CONTACT OBJECT ── */}
      {mounted && typeof document !== 'undefined' ? createPortal(dialogContent, document.body) : null}
    </div>
  );
};

export default ConnectWithMe;
