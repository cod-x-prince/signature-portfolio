"use client";

import React, { useEffect, useRef, useState } from 'react';
import { siteConfig } from '@/content/site';
import { copyTextToClipboard } from '@/lib/copy-email';

interface EmailCopyLinkProps {
  label?: string;
  email?: string;
  className?: string;
  tabIndex?: number;
  copiedLabel?: string;
}

/**
 * Progressive email link that copies the address to clipboard on click with
 * inline "Copied ✓" feedback instead of invoking broken `mailto:` OS handlers.
 * Zero animation-library dependencies (safe for `/shortfolio`).
 */
export const EmailCopyLink: React.FC<EmailCopyLinkProps> = ({
  label = 'Email',
  email = siteConfig.contactEmail,
  className = '',
  tabIndex,
  copiedLabel = 'Copied ✓',
}) => {
  const [status, setStatus] = useState<'idle' | 'copied' | 'fallback'>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (timerRef.current) clearTimeout(timerRef.current);
    const copied = await copyTextToClipboard(email);
    setStatus(copied ? 'copied' : 'fallback');
    timerRef.current = setTimeout(() => {
      setStatus('idle');
    }, 2400);
  };

  return (
    <a
      href={`mailto:${email}`}
      onClick={handleClick}
      tabIndex={tabIndex}
      aria-label={status === 'copied' ? `${email} copied to clipboard` : `Copy email address ${email}`}
      className={className}
    >
      <span>{status === 'copied' ? copiedLabel : status === 'fallback' ? email : label}</span>
      <span className="sr-only" aria-live="polite">
        {status === 'copied' ? `${email} copied to clipboard` : ''}
      </span>
    </a>
  );
};

export default EmailCopyLink;
