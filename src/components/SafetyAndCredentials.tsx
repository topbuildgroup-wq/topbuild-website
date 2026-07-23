import React from 'react';
import { CLIENT_TESTIMONIALS, COMPANY_INFO } from '../data/mockData';
import { ShieldCheck, Award, FileCheck2, HardHat, Quote } from 'lucide-react';

export const SafetyAndCredentials: React.FC = () => {
  return (
    <section className="py-24 bg-[#15171c] text-white border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Credentials & Safety Banner Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-20">
          <div className="lg:col-span-6 space-y-6">
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#f25822] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>[ ALBERTA SAFETY & COMPLIANCE ]</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight font-display text-white">
              ZERO INCIDENT SAFETY CULTURE
            </h2>
            <p className="text-neutral-300 font-sans leading-relaxed text-sm sm:text-base border-l-2 border-[#f25822] pl-4">
              TOPBUILD Construction maintains an immaculate safety record across all commercial job sites in Calgary. Safety is engineered into every daily toolbox talk, trade orientation, and site hazard assessment.
            </p>

            <div className="grid grid-cols-2 gap-4 font-mono text-xs pt-2">
              <div className="bg-[#0e0f12] p-4 border border-neutral-800">
                <div className="text-neutral-500 text-[10px] uppercase">ALBERTA COR NUMBER</div>
                <div className="text-white font-bold mt-1 text-sm">{COMPANY_INFO.corNumber}</div>
              </div>
              <div className="bg-[#0e0f12] p-4 border border-neutral-800">
                <div className="text-neutral-500 text-[10px] uppercase">CITY OF CALGARY LICENSE</div>
                <div className="text-white font-bold mt-1 text-sm">{COMPANY_INFO.cityPermitLicense}</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            {[
              {
                icon: HardHat,
                title: 'ALBERTA COR CERTIFIED',
                desc: 'Certificate of Recognition issued by Alberta Construction Safety Association (ACSA).',
              },
              {
                icon: ShieldCheck,
                title: '$10M COMMERCIAL LIABILITY',
                desc: 'Comprehensive general liability & Builder’s Risk insurance coverage on all active jobs.',
              },
              {
                icon: Award,
                title: 'RED SEAL SUPERINTENDENTS',
                desc: 'Every TOPBUILD site superintendent is a certified Journeyman Red Seal professional.',
              },
              {
                icon: FileCheck2,
                title: 'WCB ALBERTA IN GOOD STANDING',
                desc: 'Full Workers’ Compensation Board clearance with top-tier experience rating.',
              },
            ].map((item, idx) => (
              <div key={idx} className="bg-[#0e0f12] p-5 border border-neutral-800 hover:border-[#f25822] transition-colors">
                <item.icon className="w-6 h-6 text-[#f25822] mb-3" />
                <h3 className="text-xs font-bold font-display uppercase tracking-wider text-white mb-1.5">
                  {item.title}
                </h3>
                <p className="text-[11px] text-neutral-400 font-sans leading-snug">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Client Testimonials Section */}
        <div className="border-t border-neutral-800 pt-16">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#f25822] mb-8 text-center">
            [ CLIENT TESTIMONIALS & REFERENCES ]
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {CLIENT_TESTIMONIALS.map((t, idx) => (
              <div key={idx} className="bg-[#0e0f12] p-8 border border-neutral-800 relative">
                <Quote className="w-10 h-10 text-[#f25822]/20 absolute top-6 right-6" />
                <p className="text-neutral-200 text-sm sm:text-base font-sans italic leading-relaxed mb-6 relative z-10">
                  "{t.quote}"
                </p>
                <div className="border-t border-neutral-800/80 pt-4 font-mono">
                  <div className="text-sm font-bold text-white uppercase">{t.author}</div>
                  <div className="text-xs text-[#f25822]">{t.role}</div>
                  <div className="text-[11px] text-neutral-400 uppercase tracking-wider mt-0.5">{t.company}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
