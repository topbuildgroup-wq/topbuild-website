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
    <section id="services" className="py-24 bg-white text-[#111111] border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-neutral-200 pb-8">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-[#f25822] mb-2 font-bold flex items-center gap-2">
              <Layers className="w-3.5 h-3.5" />
              <span>[ CORE CAPABILITIES ]</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight font-display text-[#111111]">
              Commercial Divisions
            </h2>
          </div>
          <p className="mt-4 md:mt-0 text-neutral-600 text-sm max-w-md font-sans leading-relaxed">
            TOPBUILD provides end-to-end commercial general contracting services, structured around fixed deliverables, site safety, and Calgary municipal compliance.
          </p>
        </div>

        {/* Services List - Architectural Row Layout */}
        <div className="space-y-4">
          {SERVICES.map((service) => (
            <div
              key={service.id}
              className="bg-neutral-50 hover:bg-white border border-neutral-200 hover:border-[#111111] transition-all p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm group"
            >
              {/* Left Column: Number + Title */}
              <div className="flex items-start gap-6 lg:w-1/2">
                <span className="font-mono text-3xl sm:text-4xl font-black text-[#f25822] group-hover:translate-x-1 transition-transform">
                  {service.number}
                </span>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold font-display uppercase tracking-tight text-[#111111] group-hover:text-[#f25822] transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-600 mt-1 font-sans max-w-xl leading-relaxed">
                    {service.shortDesc}
                  </p>
                </div>
              </div>

              {/* Middle Column: Specs / Key Tags */}
              <div className="hidden xl:flex items-center gap-4 font-mono text-xs text-neutral-600">
                <div className="bg-white px-3 py-2 border border-neutral-200">
                  <span className="text-neutral-400 block text-[10px] uppercase">TIMELINE</span>
                  <span className="text-[#111111] font-bold">{service.typicalTimeline}</span>
                </div>
                <div className="bg-white px-3 py-2 border border-neutral-200">
                  <span className="text-neutral-400 block text-[10px] uppercase">SCALE</span>
                  <span className="text-[#111111] font-bold">{service.typicalSqFt}</span>
                </div>
              </div>

              {/* Right Column: CTA */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedService(service)}
                  className="bg-[#111111] hover:bg-[#f25822] text-white font-mono text-xs uppercase font-bold tracking-wider px-5 py-3 transition-colors flex items-center gap-2"
                >
                  <span>SPECIFICATIONS</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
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
