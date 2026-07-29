import React from 'react';
import { ArrowUpRight, ShieldCheck, MapPin, Building2, ChevronRight } from 'lucide-react';

interface HeroSectionProps {
  onOpenTenderModal: () => void;
  onExploreWork: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenTenderModal, onExploreWork }) => {
  return (
    <section className="relative pt-28 sm:pt-36 pb-16 sm:pb-24 bg-white border-b border-neutral-200 overflow-hidden">
      {/* Background Subtle Architectural Grid */}
      <div className="absolute inset-0 bg-grid-pattern-light pointer-events-none opacity-60" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Text Block */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 bg-neutral-100 border border-neutral-200 px-3 py-1.5 font-mono text-xs text-neutral-800">
              <span className="w-2 h-2 rounded-full bg-[#f25822] animate-pulse" />
              <span className="font-bold text-[#111111]">CALGARY, ALBERTA</span>
              <span className="text-neutral-400">|</span>
              <span className="text-neutral-600">GENERAL CONTRACTOR</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-[#111111] tracking-tight leading-[1.08] font-display">
              Commercial <br />
              <span className="text-[#f25822]">Construction</span> <br />
              Redefined.
            </h1>

            <p className="text-neutral-600 text-base sm:text-lg max-w-xl font-sans leading-relaxed">
              Base building revitalizations, corporate tenant improvements, industrial facilities, and pre-construction management executed with absolute precision across Calgary.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <button
                onClick={onOpenTenderModal}
                className="bg-[#111111] hover:bg-[#f25822] text-white font-sans text-xs font-bold uppercase tracking-widest px-8 py-4 transition-all duration-300 flex items-center justify-center gap-3 shadow-sm group"
              >
                <span>REQUEST TENDER ESTIMATE</span>
                <ArrowUpRight className="w-4 h-4 text-[#f25822] group-hover:text-white transition-colors" />
              </button>

              <button
                onClick={onExploreWork}
                className="bg-neutral-100 hover:bg-neutral-200 text-[#111111] border border-neutral-300 font-sans text-xs font-bold uppercase tracking-widest px-8 py-4 transition-all flex items-center justify-center gap-2"
              >
                <span>EXPLORE WORK</span>
                <ChevronRight className="w-4 h-4 text-neutral-500" />
              </button>
            </div>

            {/* Key Trust Stats Row */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-neutral-200 font-mono text-xs text-neutral-700">
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-[#111111] font-display">
                  1,500,000+
                </div>
                <div className="text-[11px] text-neutral-500 uppercase mt-0.5">SQ FT DELIVERED</div>
              </div>

              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-[#111111] font-display">
                  98.4%
                </div>
                <div className="text-[11px] text-neutral-500 uppercase mt-0.5">ON-TIME DELIVERY</div>
              </div>

              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-[#f25822] font-display flex items-center gap-1">
                  <ShieldCheck className="w-5 h-5 inline" /> COR
                </div>
                <div className="text-[11px] text-neutral-500 uppercase mt-0.5">ALBERTA CERTIFIED</div>
              </div>
            </div>
          </div>

          {/* Right Feature Panel: Commercial General Contracting Blueprint */}
          <div className="lg:col-span-5 relative">
            <div className="border border-neutral-200 bg-white p-6 sm:p-8 shadow-md relative space-y-6">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                <div className="font-mono text-xs uppercase font-bold tracking-wider text-[#f25822]">
                  [ COMMERCIAL SPECIFICATIONS ]
                </div>
                <div className="font-mono text-xs text-neutral-500 font-bold">
                  CALGARY, AB
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-neutral-50 p-4 border border-neutral-200">
                  <div className="text-xs font-mono font-bold text-neutral-500 uppercase">CORE DIVISIONS</div>
                  <div className="text-sm font-bold text-[#111111] mt-1 font-sans">
                    Tenant Improvements • Base Building • Industrial Logistics • Retail & Hospitality
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                  <div className="bg-neutral-50 p-3 border border-neutral-200">
                    <span className="text-neutral-500 block text-[10px] uppercase font-bold">SAFETY CERT</span>
                    <span className="font-bold text-[#111111]">Alberta COR #882910</span>
                  </div>
                  <div className="bg-neutral-50 p-3 border border-neutral-200">
                    <span className="text-neutral-500 block text-[10px] uppercase font-bold">LIABILITY COVERAGE</span>
                    <span className="font-bold text-[#111111]">$10,000,000 Commercial</span>
                  </div>
                </div>

                <div className="bg-[#111111] text-white p-5 font-mono text-xs space-y-2">
                  <div className="text-[#f25822] font-bold text-[11px] uppercase tracking-wider">
                    CALGARY MUNICIPAL PERMIT & SUB-TRADE OVERSIGHT
                  </div>
                  <p className="text-neutral-300 text-xs font-sans leading-relaxed">
                    Full end-to-end City of Calgary building permits, master trade permits, Red Seal sub-contractor supervision, and transparent open-book cost accounting.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between font-mono text-[11px] text-neutral-500 border-t border-neutral-100">
                <span>LIC: CAL-BUS-2026-9021</span>
                <span className="text-[#f25822] font-bold">TOPBUILD GROUP</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
