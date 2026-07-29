import React from 'react';
import { X, CheckCircle, ArrowRight, Clock, Maximize2, Users, FileText } from 'lucide-react';
import { CommercialService } from '../types';

interface ServiceDrawerProps {
  service: CommercialService | null;
  onClose: () => void;
  onOpenTenderWithService: (serviceTitle: string) => void;
}

export const ServiceDrawer: React.FC<ServiceDrawerProps> = ({
  service,
  onClose,
  onOpenTenderWithService,
}) => {
  if (!service) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm animate-fadeIn">
      {/* Backdrop click */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Drawer Body */}
      <div className="relative w-full max-w-2xl bg-white text-[#111111] h-full overflow-y-auto border-l border-neutral-200 p-6 sm:p-10 z-10 shadow-2xl flex flex-col justify-between">
        <div>
          {/* Top Bar */}
          <div className="flex items-center justify-between pb-6 border-b border-neutral-200">
            <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-[#f25822] font-bold">
              <span className="text-xl font-bold font-display">{service.number}</span>
              <span>/ COMMERCIAL SERVICE SPECIFICATION</span>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-neutral-600 hover:text-[#111111] bg-neutral-100 border border-neutral-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Service Title */}
          <div className="mt-8 mb-6">
            <h3 className="text-2xl sm:text-4xl font-extrabold font-display uppercase tracking-tight text-[#111111] mb-4">
              {service.title}
            </h3>
            <p className="text-neutral-700 font-sans leading-relaxed text-sm sm:text-base border-l-2 border-[#f25822] pl-4">
              {service.fullDesc}
            </p>
          </div>

          {/* Division Specification Box */}
          <div className="mb-8 p-5 bg-neutral-900 text-white border border-neutral-800 font-mono text-xs space-y-2">
            <div className="flex items-center justify-between text-[#f25822] font-bold text-[11px] uppercase tracking-wider">
              <span>DIVISION COMPLIANCE SUMMARY</span>
              <span>CALGARY, AB</span>
            </div>
            <p className="text-neutral-300 font-sans text-xs leading-relaxed">
              TOPBUILD manages all municipal permits, architectural coordination, sub-trade scheduling, safety COR protocols, and turnover documentation.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 gap-px bg-neutral-200 border border-neutral-200 mb-8">
            <div className="bg-neutral-50 p-4">
              <div className="font-mono text-[10px] text-neutral-500 uppercase tracking-widest font-bold flex items-center gap-1.5 mb-1">
                <Clock className="w-3.5 h-3.5 text-[#f25822]" />
                <span>TYPICAL TIMELINE</span>
              </div>
              <div className="font-mono text-base font-bold text-[#111111]">{service.typicalTimeline}</div>
            </div>
            <div className="bg-neutral-50 p-4">
              <div className="font-mono text-[10px] text-neutral-500 uppercase tracking-widest font-bold flex items-center gap-1.5 mb-1">
                <Maximize2 className="w-3.5 h-3.5 text-[#f25822]" />
                <span>TYPICAL SCOPE SIZE</span>
              </div>
              <div className="font-mono text-base font-bold text-[#111111]">{service.typicalSqFt}</div>
            </div>
          </div>

          {/* Key Deliverables */}
          <div className="mb-8">
            <div className="font-mono text-xs uppercase tracking-widest text-[#f25822] font-bold mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span>CORE SCOPE & DELIVERABLES</span>
            </div>
            <ul className="space-y-2.5">
              {service.keyDeliverables.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 bg-neutral-50 p-3 border border-neutral-200 text-xs sm:text-sm text-neutral-800 font-sans">
                  <CheckCircle className="w-4 h-4 text-[#f25822] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Sub-Trades Managed */}
          <div className="mb-8">
            <div className="font-mono text-xs uppercase tracking-widest text-neutral-500 font-bold mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-[#f25822]" />
              <span>PRIMARY SUB-TRADES MANAGED</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {service.subTradesManaged.map((trade, idx) => (
                <span
                  key={idx}
                  className="font-mono text-[11px] uppercase tracking-wider bg-neutral-100 text-neutral-800 px-3 py-1.5 border border-neutral-200"
                >
                  {trade}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Drawer Bottom CTA */}
        <div className="pt-6 border-t border-neutral-200 mt-6">
          <button
            onClick={() => {
              onClose();
              onOpenTenderWithService(service.title);
            }}
            className="w-full bg-[#111111] hover:bg-[#f25822] text-white font-mono text-xs uppercase font-bold tracking-wider py-4 px-6 transition-all flex items-center justify-center gap-3"
          >
            <span>TENDER THIS SERVICE SCOPE</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
