import React, { useState } from 'react';
import { SERVICES } from '../data/mockData';
import { CommercialService } from '../types';
import { CheckCircle2, ArrowUpRight, ChevronRight, Clock, Maximize2, Users, FileText } from 'lucide-react';

interface ServicesPageProps {
  onOpenTenderWithService: (serviceName: string) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ onOpenTenderWithService }) => {
  const [activeServiceId, setActiveServiceId] = useState<string>(SERVICES[0].id);

  const selectedService = SERVICES.find((s) => s.id === activeServiceId) || SERVICES[0];

  return (
    <div className="pt-24 pb-20 bg-[#f8f9fa] min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-neutral-200 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-[#f25822] font-mono text-xs uppercase tracking-widest font-bold mb-2">
            [ SERVICES / CAPABILITIES ]
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#111111] tracking-tight font-display">
            Commercial Divisions
          </h1>
          <p className="mt-3 text-neutral-600 max-w-3xl text-base leading-relaxed">
            TOPBUILD delivers full-spectrum general contracting and pre-construction management for Calgary commercial landlords, asset managers, corporate tenants, and industrial operators.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Division Menu */}
          <div className="lg:col-span-4 space-y-3">
            <div className="text-xs font-mono uppercase tracking-widest text-neutral-500 font-bold mb-2 px-1">
              Select Construction Division
            </div>
            {SERVICES.map((service) => {
              const isActive = service.id === activeServiceId;
              return (
                <button
                  key={service.id}
                  onClick={() => setActiveServiceId(service.id)}
                  className={`w-full text-left p-5 transition-all border flex items-center justify-between group ${
                    isActive
                      ? 'bg-[#111111] text-white border-[#111111] shadow-md'
                      : 'bg-white text-neutral-800 border-neutral-200 hover:border-neutral-400'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="font-mono text-[11px] text-[#f25822] font-bold">
                      {service.number}
                    </div>
                    <div className="font-bold text-sm font-display">{service.title}</div>
                    <div className={`text-xs font-mono line-clamp-1 ${isActive ? 'text-neutral-300' : 'text-neutral-500'}`}>
                      {service.shortDesc}
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isActive ? 'text-[#f25822] translate-x-1' : 'text-neutral-400 group-hover:text-neutral-800'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right Service Detail Panel */}
          <div className="lg:col-span-8 bg-white border border-neutral-200 p-6 sm:p-10 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-neutral-200 pb-6 mb-6">
                <div>
                  <span className="text-[#f25822] font-mono text-xs uppercase font-bold tracking-widest">
                    {selectedService.number} / DIVISION SPECIFICATION
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111] font-display mt-1">
                    {selectedService.title}
                  </h2>
                </div>
              </div>

              {/* Division Overview Spec Box */}
              <div className="mb-8 p-6 bg-neutral-900 text-white border border-neutral-800 font-mono text-xs space-y-3">
                <div className="flex items-center justify-between text-[#f25822] font-bold text-[11px] uppercase tracking-wider">
                  <span>DIVISION SPECIFICATION & MUNICIPAL COMPLIANCE</span>
                  <span>CALGARY REGION</span>
                </div>
                <p className="text-neutral-300 font-sans text-xs leading-relaxed">
                  Full general contracting scope covering pre-construction estimating, City of Calgary trade permits, Red Seal site supervision, and Alberta COR safety governance.
                </p>
              </div>

              {/* Detail Paragraphs */}
              <div className="space-y-4 text-sm text-neutral-700 leading-relaxed mb-8">
                <p>{selectedService.fullDesc}</p>
                <p className="text-xs text-neutral-500 italic bg-neutral-50 p-4 border-l-2 border-[#f25822]">
                  "TOPBUILD handles all city permitting, architectural coordination, sub-trade oversight, safety COR protocols, and landlord sign-offs from day zero to occupancy turn-over."
                </p>
              </div>

              {/* Core Deliverables Grid */}
              <div className="mb-8">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[#111111] font-bold mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f25822]" />
                  DIVISION SCOPE & DELIVERABLES
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedService.keyDeliverables.map((item, idx) => (
                    <div key={idx} className="bg-neutral-50 p-3 border border-neutral-200 font-mono text-xs text-neutral-800 flex items-start gap-2">
                      <span className="text-[#f25822] font-bold">›</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Spec Guidelines */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-neutral-100 border border-neutral-200 font-mono text-xs mb-8">
                <div>
                  <div className="text-neutral-500 text-[10px] uppercase font-bold">TYPICAL TIMELINE</div>
                  <div className="font-bold text-[#111111] mt-1">{selectedService.typicalTimeline}</div>
                </div>
                <div>
                  <div className="text-neutral-500 text-[10px] uppercase font-bold">TYPICAL SCOPE SIZE</div>
                  <div className="font-bold text-[#111111] mt-1">{selectedService.typicalSqFt}</div>
                </div>
              </div>
            </div>

            {/* Bottom Action */}
            <div className="border-t border-neutral-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs font-mono text-neutral-500">
                Ready to review drawings or request an estimate for this division?
              </div>
              <button
                onClick={() => onOpenTenderWithService(selectedService.title)}
                className="w-full sm:w-auto bg-[#111111] hover:bg-[#f25822] text-white px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
              >
                <span>REQUEST TENDER FOR THIS SERVICE</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
