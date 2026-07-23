import React, { useState } from 'react';
import { SERVICES } from '../data/mockData';
import { CommercialService } from '../types';
import { ServiceDrawer } from './ServiceDrawer';
import { ArrowUpRight, ChevronRight, Layers } from 'lucide-react';

interface NumberedServicesProps {
  onOpenTenderWithService: (serviceTitle: string) => void;
}

export const NumberedServices: React.FC<NumberedServicesProps> = ({ onOpenTenderWithService }) => {
  const [selectedService, setSelectedService] = useState<CommercialService | null>(null);

  return (
    <section id="services" className="py-24 bg-[#0e0f12] text-white border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 border-b border-neutral-800 pb-8">
          <div>
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#f25822] mb-3 flex items-center gap-2">
              <Layers className="w-3.5 h-3.5" />
              <span>[ CORE CAPABILITIES ]</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight font-display text-white">
              NUMBERED COMMERCIAL SERVICES
            </h2>
          </div>
          <p className="mt-4 md:mt-0 text-neutral-400 text-sm max-w-md font-sans">
            TOPBUILD provides end-to-end commercial general contracting services, structured around fixed deliverables, site safety, and Calgary municipal compliance.
          </p>
        </div>

        {/* Services List - Architectural Row Layout */}
        <div className="space-y-px bg-neutral-800 border border-neutral-800">
          {SERVICES.map((service) => (
            <div
              key={service.id}
              className="bg-[#15171c] hover:bg-[#1a1d24] transition-all p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8 group"
            >
              {/* Left Column: Number + Title */}
              <div className="flex items-start gap-6 lg:w-1/2">
                <span className="font-mono text-3xl sm:text-4xl font-black text-[#f25822] group-hover:translate-x-1 transition-transform">
                  {service.number}
                </span>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold font-display uppercase tracking-tight text-white group-hover:text-[#f25822] transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-400 mt-2 font-sans max-w-xl leading-relaxed">
                    {service.shortDesc}
                  </p>
                </div>
              </div>

              {/* Middle Column: Specs / Key Tags */}
              <div className="hidden xl:flex items-center gap-6 font-mono text-xs text-neutral-400">
                <div className="bg-[#0e0f12] px-3 py-2 border border-neutral-800">
                  <span className="text-neutral-500 block text-[10px] uppercase">TIMELINE</span>
                  <span className="text-white font-semibold">{service.typicalTimeline}</span>
                </div>
                <div className="bg-[#0e0f12] px-3 py-2 border border-neutral-800">
                  <span className="text-neutral-500 block text-[10px] uppercase">SCALE</span>
                  <span className="text-white font-semibold">{service.typicalSqFt}</span>
                </div>
              </div>

              {/* Right Column: CTA */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedService(service)}
                  className="bg-[#0e0f12] hover:bg-[#f25822] text-neutral-300 hover:text-white font-mono text-xs uppercase font-semibold tracking-wider px-5 py-3 border border-neutral-800 hover:border-[#f25822] transition-all flex items-center gap-2 group/btn"
                >
                  <span>VIEW SPECIFICATIONS</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#f25822] group-hover/btn:text-white transition-colors" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Service Detail Drawer */}
      <ServiceDrawer
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onOpenTenderWithService={onOpenTenderWithService}
      />
    </section>
  );
};
