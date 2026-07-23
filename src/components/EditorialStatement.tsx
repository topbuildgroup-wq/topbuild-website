import React from 'react';
import { ShieldAlert, Zap, Layers, BarChart3, Check } from 'lucide-react';
import { COMPANY_INFO } from '../data/mockData';

export const EditorialStatement: React.FC = () => {
  const pillars = [
    {
      number: '01',
      title: 'FIXED-BUDGET CERTAINTY',
      description: 'Comprehensive pre-construction estimating with clear line-item scope coverage to eliminate change-order creep.',
    },
    {
      number: '02',
      title: 'ACCELERATED SCHEDULES',
      description: 'Dedicated site superintendents and critical-path scheduling ensure fast-track occupancy with zero trade downtime.',
    },
    {
      number: '03',
      title: 'LOCAL SUB-TRADE NETWORK',
      description: 'Direct relationships with Calgary’s premier Red Seal sub-trades for competitive tendering and uncompromised craftsmanship.',
    },
    {
      number: '04',
      title: 'PERMIT & SAFETY RIGOR',
      description: 'City of Calgary Development/Building permit management and full Alberta COR safety compliance on every site.',
    },
  ];

  return (
    <section id="about" className="py-20 lg:py-28 bg-[#15171c] text-white border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Narrative Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start mb-20">
          <div className="lg:col-span-5">
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#f25822] mb-3">
              [ POSITIONING & PHILOSOPHY ]
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight font-display leading-[1.0] text-white">
              BUILT ON PRECISION. <br />
              <span className="text-[#f25822]">GOVERNED BY INTEGRITY.</span>
            </h2>
          </div>

          <div className="lg:col-span-7 space-y-6 text-neutral-300 font-sans leading-relaxed text-base sm:text-lg">
            <p className="border-l-2 border-[#f25822] pl-4 text-white font-medium">
              Commercial construction demands rigorous accountability. At TOPBUILD, we bridge the gap between complex architectural vision and predictable site execution.
            </p>
            <p className="text-neutral-400">
              Operating exclusively across Calgary and Southern Alberta, our team brings deep local market experience to commercial base building, tenant improvements, and industrial conversions. We operate with radical transparency, transparent cost accounting, and strict site leadership.
            </p>

            <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs text-neutral-300 uppercase tracking-wider">
              {COMPANY_INFO.coverageAreas.slice(0, 6).map((area, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-[#0e0f12] p-2.5 border border-neutral-800">
                  <span className="w-1.5 h-1.5 bg-[#f25822]"></span>
                  <span>{area}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-neutral-800 border border-neutral-800">
          {pillars.map((pillar) => (
            <div
              key={pillar.number}
              className="bg-[#0e0f12] p-6 sm:p-8 flex flex-col justify-between hover:border-[#f25822] transition-all group"
            >
              <div>
                <div className="font-mono text-2xl font-black text-[#f25822] mb-4">
                  {pillar.number}
                </div>
                <h3 className="text-base font-bold font-display uppercase tracking-wide text-white mb-3 group-hover:text-[#f25822] transition-colors">
                  {pillar.title}
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                  {pillar.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-800/80 font-mono text-[10px] text-neutral-500 uppercase tracking-widest flex items-center justify-between">
                <span>VERIFIED STANDARD</span>
                <Check className="w-3.5 h-3.5 text-[#f25822]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
