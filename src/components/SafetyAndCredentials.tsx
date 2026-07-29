import React from 'react';
import { CLIENT_TESTIMONIALS, COMPANY_INFO } from '../data/mockData';
import { ShieldCheck, Award, FileCheck2, HardHat, Quote } from 'lucide-react';

export const SafetyAndCredentials: React.FC = () => {
  return (
    <section className="py-24 bg-white text-[#111111] border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Credentials & Safety Banner Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
          <div className="lg:col-span-6 space-y-6">
            <div className="font-mono text-xs uppercase tracking-widest text-[#f25822] font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>[ ALBERTA SAFETY & COMPLIANCE ]</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight font-display text-[#111111]">
              Zero Incident Safety Culture
            </h2>
            <p className="text-neutral-700 font-sans leading-relaxed text-sm sm:text-base border-l-2 border-[#f25822] pl-4">
              TOPBUILD Construction maintains an immaculate safety record across all commercial job sites in Calgary. Safety is engineered into every daily toolbox talk, trade orientation, and site hazard assessment.
            </p>

            <div className="grid grid-cols-2 gap-4 font-mono text-xs pt-2">
              <div className="bg-neutral-50 p-4 border border-neutral-200 shadow-sm">
                <div className="text-neutral-500 text-[10px] uppercase font-bold">ALBERTA COR NUMBER</div>
                <div className="text-[#111111] font-bold mt-1 text-sm">{COMPANY_INFO.corNumber}</div>
              </div>
              <div className="bg-neutral-50 p-4 border border-neutral-200 shadow-sm">
                <div className="text-neutral-500 text-[10px] uppercase font-bold">CITY OF CALGARY LICENSE</div>
                <div className="text-[#111111] font-bold mt-1 text-sm">{COMPANY_INFO.cityPermitLicense}</div>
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
              <div key={idx} className="bg-neutral-50 p-5 border border-neutral-200 hover:border-[#111111] transition-colors shadow-sm">
                <item.icon className="w-6 h-6 text-[#f25822] mb-3" />
                <h3 className="text-xs font-bold font-display uppercase tracking-wider text-[#111111] mb-1.5">
                  {item.title}
                </h3>
                <p className="text-[11px] text-neutral-600 font-sans leading-snug">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Client Testimonials Section */}
        <div className="border-t border-neutral-200 pt-16">
          <div className="font-mono text-xs uppercase tracking-widest text-[#f25822] font-bold mb-8 text-center">
            [ CLIENT TESTIMONIALS & REFERENCES ]
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {CLIENT_TESTIMONIALS.map((t, idx) => (
              <div key={idx} className="bg-neutral-50 p-8 border border-neutral-200 relative shadow-sm">
                <Quote className="w-10 h-10 text-[#f25822]/20 absolute top-6 right-6" />
                <p className="text-neutral-800 text-sm sm:text-base font-sans italic leading-relaxed mb-6 relative z-10">
                  "{t.quote}"
                </p>
                <div className="border-t border-neutral-200 pt-4 font-mono">
                  <div className="text-sm font-bold text-[#111111] uppercase">{t.author}</div>
                  <div className="text-xs text-[#f25822] font-bold">{t.role}</div>
                  <div className="text-[11px] text-neutral-500 uppercase tracking-wider mt-0.5">{t.company}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
