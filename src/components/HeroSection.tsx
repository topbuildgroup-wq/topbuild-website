import React from 'react';
import { ArrowRight, Shield, Building2, CheckCircle2 } from 'lucide-react';
import { COMPANY_INFO } from '../data/mockData';

interface HeroSectionProps {
  onOpenTenderModal: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenTenderModal }) => {
  return (
    <section className="relative min-h-[90vh] lg:min-h-screen pt-28 pb-16 lg:pt-36 lg:pb-24 flex flex-col justify-between bg-[#0e0f12] text-white overflow-hidden border-b border-neutral-800">
      {/* Background High-Res Commercial Architecture Image with Dark Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=2000"
          alt="Commercial Architecture Calgary"
          className="w-full h-full object-cover opacity-25 filter grayscale contrast-125"
          referrerPolicy="no-referrer"
        />
        {/* Dark Vignette & Architectural Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0f12] via-[#0e0f12]/80 to-[#0e0f12]/60" />
        {/* Subtle Blueprint Grid Pattern Overlay */}
        <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full my-auto">
        {/* Monospaced Meta Header Badges */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-6">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] bg-[#15171c] border border-neutral-800 px-3 py-1.5 text-neutral-300">
            <span className="w-2 h-2 bg-[#f25822]"></span>
            CALGARY, ALBERTA
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] bg-[#15171c] border border-neutral-800 px-3 py-1.5 text-[#f25822]">
            [ COMMERCIAL GENERAL CONTRACTOR ]
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] bg-[#15171c] border border-neutral-800 px-3 py-1.5 text-neutral-400">
            COR SAFETY CERTIFIED
          </span>
        </div>

        {/* Large Architectural Hero Heading */}
        <div className="max-w-5xl">
          <h1 className="text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-black uppercase tracking-tight text-white leading-[0.92] font-display mb-8">
            PRECISION <br className="hidden sm:block" />
            COMMERCIAL <br />
            <span className="text-[#f25822]">CONSTRUCTION.</span>
          </h1>

          <p className="text-lg sm:text-xl lg:text-2xl text-neutral-300 max-w-3xl font-sans font-light leading-relaxed mb-10 border-l-2 border-[#f25822] pl-5 sm:pl-6">
            TOPBUILD Construction delivers high-performance base building, tenant improvements, industrial facilities, and pre-construction management in Calgary and Western Canada.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <button
              onClick={onOpenTenderModal}
              className="bg-[#f25822] hover:bg-[#d94816] text-white font-mono text-xs font-bold uppercase tracking-[0.2em] py-4 px-8 transition-all flex items-center justify-center gap-3 group border border-[#f25822] shadow-xl shadow-[#f25822]/10"
            >
              <span>START A PROJECT TENDER</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>

            <a
              href="#projects"
              className="bg-[#15171c] hover:bg-neutral-800 text-white hover:text-[#f25822] font-mono text-xs font-semibold uppercase tracking-[0.2em] py-4 px-8 border border-neutral-800 transition-all text-center flex items-center justify-center gap-2"
            >
              <Building2 className="w-4 h-4 text-[#f25822]" />
              <span>EXPLORE PORTFOLIO</span>
            </a>
          </div>
        </div>
      </div>

      {/* Hero Bottom Architectural Metrics Bar */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-12 sm:mt-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-neutral-800 border border-neutral-800">
          {COMPANY_INFO.stats.map((stat, idx) => (
            <div key={idx} className="bg-[#15171c] p-4 sm:p-6 flex flex-col justify-between">
              <div className="font-mono text-[10px] sm:text-xs uppercase tracking-widest text-neutral-400 mb-2">
                {stat.label}
              </div>
              <div className="text-2xl sm:text-4xl font-extrabold font-display text-white tracking-tight flex items-baseline gap-1">
                <span className="text-[#f25822]">{stat.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
