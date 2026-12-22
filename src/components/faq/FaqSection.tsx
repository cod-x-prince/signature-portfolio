"use client";

import React from 'react';
import { faqItems } from '@/content/faq';
import { WorkEditorialDivider } from '@/components/shared/WorkEditorialDivider';
import { FilmGrainOverlay } from '@/components/shared/FilmGrainOverlay';

/**
 * AEO-friendly FAQ section matching the dark editorial surface (`#09090C`)
 * and sharing exact Q&A copy with the `FAQPage` JSON-LD schema.
 */
export const FaqSection: React.FC = () => {
  return (
    <section
      id="faq"
      aria-labelledby="faq-section-heading"
      className="relative w-full bg-[#09090C] text-[#FAF9F6] px-4 sm:px-6 md:px-8 lg:pl-10 lg:pr-32 xl:pr-40 py-16 sm:py-20 lg:py-24 selection:bg-[#FAF9F6] selection:text-[#09090C]"
    >
      <FilmGrainOverlay surface="dark" />

      <div className="relative z-10 w-full mx-auto" style={{ maxWidth: '2200px' }}>
        <div className="mb-10 sm:mb-12">
          <WorkEditorialDivider
            surface="dark"
            label="FAQ"
            ariaLabel="Frequently Asked Questions"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-4">
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#FF8B4D] mb-3">
              Questions &amp; Answers
            </p>
            <h2
              id="faq-section-heading"
              className="font-display font-bold text-3xl sm:text-4xl lg:text-[2.6rem] leading-[1.05] tracking-tight text-[#FAF9F6]"
            >
              Working together, clearly explained.
            </h2>
          </div>

          <dl className="lg:col-span-8 m-0 divide-y divide-white/10 border-y border-white/10">
            {faqItems.map((item, idx) => (
              <div
                key={item.question}
                className="py-5 sm:py-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
              >
                <dt className="md:col-span-5 flex items-baseline gap-3">
                  <span
                    aria-hidden="true"
                    className="font-mono text-[11px] tracking-[0.18em] text-[#FF8B4D] shrink-0 tabular-nums"
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-sans text-[15px] sm:text-base font-medium leading-snug text-[#FAF9F6]">
                    {item.question}
                  </h3>
                </dt>
                <dd className="md:col-span-7 m-0 font-sans text-sm sm:text-[15px] leading-relaxed text-[#FAF9F6]/70">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};

export default FaqSection;
