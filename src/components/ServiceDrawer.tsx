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
    <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm animate-fadeIn">
      {/* Backdrop click */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Drawer Body */}
      <div className="relative w-full max-w-2xl bg-[#15171c] text-white h-full overflow-y-auto border-l border-neutral-800 p-6 sm:p-10 z-10 shadow-2xl flex flex-col justify-between">
        <div>
          {/* Top Bar */}
          <div className="flex items-center justify-between pb-6 border-b border-neutral-800">
            <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-[#f25822]">
              <span className="text-xl font-bold font-display">{service.number}</span>
              <span>/ COMMERCIAL SERVICE SPECIFICATION</span>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-neutral-400 hover:text-white bg-[#0e0f12] border border-neutral-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Service Title */}
          <div className="mt-8 mb-6">
            <h3 className="text-2xl sm:text-4xl font-extrabold font-display uppercase tracking-tight text-white mb-4">
              {service.title}
            </h3>
            <p className="text-neutral-300 font-sans leading-relaxed text-sm sm:text-base border-l-2 border-[#f25822] pl-4">
              {service.fullDesc}
            </p>
          </div>

          {/* Hero Spec Image */}
          <div className="relative h-48 sm:h-64 mb-8 border border-neutral-800 overflow-hidden">
            <img
              src={service.image}
              alt={service.title}
              className="w-full h-full object-cover filter brightness-90"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#15171c] via-transparent to-transparent" />
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 gap-px bg-neutral-800 border border-neutral-800 mb-8">
            <div className="bg-[#0e0f12] p-4">
              <div className="font-mono text-[10px] text-neutral-400 uppercase tracking-widest flex items-center gap-1.5 mb-1">
                <Clock className="w-3.5 h-3.5 text-[#f25822]" />
                <span>TYPICAL TIMELINE</span>
              </div>
              <div className="font-mono text-base font-bold text-white">{service.typicalTimeline}</div>
            </div>
            <div className="bg-[#0e0f12] p-4">
              <div className="font-mono text-[10px] text-neutral-400 uppercase tracking-widest flex items-center gap-1.5 mb-1">
                <Maximize2 className="w-3.5 h-3.5 text-[#f25822]" />
                <span>TYPICAL SCOPE SIZE</span>
              </div>
              <div className="font-mono text-base font-bold text-white">{service.typicalSqFt}</div>
            </div>
          </div>

          {/* Key Deliverables */}
          <div className="mb-8">
            <div className="font-mono text-xs uppercase tracking-widest text-[#f25822] mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span>CORE SCOPE & DELIVERABLES</span>
            </div>
            <ul className="space-y-2.5">
              {service.keyDeliverables.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 bg-[#0e0f12] p-3 border border-neutral-800 text-xs sm:text-sm text-neutral-200 font-sans">
                  <CheckCircle className="w-4 h-4 text-[#f25822] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Sub-Trades Managed */}
          <div className="mb-8">
            <div className="font-mono text-xs uppercase tracking-widest text-neutral-400 mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-[#f25822]" />
              <span>PRIMARY SUB-TRADES MANAGED</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {service.subTradesManaged.map((trade, idx) => (
                <span
                  key={idx}
                  className="font-mono text-[11px] uppercase tracking-wider bg-[#0e0f12] text-neutral-300 px-3 py-1.5 border border-neutral-800"
                >
                  {trade}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Drawer Bottom CTA */}
        <div className="pt-6 border-t border-neutral-800 mt-6">
          <button
            onClick={() => {
              onClose();
              onOpenTenderWithService(service.title);
            }}
            className="w-full bg-[#f25822] hover:bg-[#d94816] text-white font-mono text-xs uppercase font-bold tracking-widest py-4 px-6 transition-all flex items-center justify-center gap-3 group"
          >
            <span>TENDER THIS SERVICE SCOPE</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
};
