import React from 'react';
import { IndustryItem } from '../types';
import { X, CheckCircle2, ArrowRight, Layers } from 'lucide-react';

interface IndustryModalProps {
  industry: IndustryItem | null;
  onClose: () => void;
  onContactForIndustry: (industryTitle: string) => void;
}

export const IndustryModal: React.FC<IndustryModalProps> = ({ industry, onClose, onContactForIndustry }) => {
  if (!industry) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white max-w-4xl w-full max-h-[92vh] overflow-y-auto rounded-sm shadow-2xl relative border border-neutral-200 animate-fadeIn my-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Image */}
        <div className="relative bg-neutral-900 h-64 sm:h-80 md:h-96 overflow-hidden">
          <img
            src={industry.heroImage}
            alt={industry.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-6 sm:p-10 text-white">
            <span className="text-[#F26B21] text-xs font-semibold uppercase tracking-wider mb-1">
              Commercial Sector
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              {industry.title} Construction
            </h2>
            <p className="text-sm sm:text-base text-neutral-200 mt-1 max-w-2xl">
              {industry.tagline}
            </p>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-10 space-y-8">
          {/* Detailed Paragraph */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Calgary Market Expertise
            </h4>
            <p className="text-base text-neutral-700 leading-relaxed">
              {industry.fullDescription}
            </p>
          </div>

          {/* Typical Scopes */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Typical Construction Scopes & Capabilities
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {industry.typicalScopes.map((scope, idx) => (
                <div key={idx} className="flex items-start gap-2.5 bg-neutral-50 p-3.5 rounded-sm border border-neutral-100">
                  <CheckCircle2 className="w-4 h-4 text-[#F26B21] shrink-0 mt-0.5" />
                  <span className="text-xs text-neutral-800 font-medium leading-normal">{scope}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Key Considerations */}
          <div className="space-y-3 bg-neutral-50 p-5 rounded-sm border border-neutral-200">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-800 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#F26B21]" />
              Critical Execution Considerations
            </h4>
            <ul className="space-y-2 mt-2">
              {industry.keyConsiderations.map((item, idx) => (
                <li key={idx} className="text-xs text-neutral-600 flex items-start gap-2">
                  <span className="text-[#F26B21] font-bold">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Footer CTA */}
          <div className="pt-6 border-t border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-neutral-500">
              Need a qualified general contractor for your {industry.title.toLowerCase()} space?
            </p>
            <button
              onClick={() => {
                onClose();
                onContactForIndustry(industry.title);
              }}
              className="bg-[#111111] hover:bg-[#F26B21] text-white text-xs font-semibold px-6 py-3 rounded-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Consult on {industry.title} Build</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
