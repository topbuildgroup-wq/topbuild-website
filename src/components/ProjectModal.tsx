import React from 'react';
import { X, Building2, MapPin, Calendar, Maximize2, Check, ArrowRight, ShieldCheck, FileSpreadsheet } from 'lucide-react';
import { CommercialProject } from '../types';

interface ProjectModalProps {
  project: CommercialProject | null;
  onClose: () => void;
  onOpenTenderWithScope: (title: string) => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onOpenTenderWithScope,
}) => {
  if (!project) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#15171c] border border-neutral-800 text-white my-8 shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between p-6 border-b border-neutral-800 bg-[#0e0f12]">
          <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-[#f25822]">
            <Building2 className="w-4 h-4" />
            <span>[ CALGARY PROJECT CASE STUDY ]</span>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white bg-[#15171c] border border-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-10 space-y-8 max-h-[80vh] overflow-y-auto">
          {/* Main Title & Category */}
          <div>
            <div className="font-mono text-xs text-neutral-400 uppercase tracking-widest mb-1">
              {project.clientCategory}
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold font-display uppercase tracking-tight text-white">
              {project.title}
            </h2>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-neutral-800 border border-neutral-800 font-mono text-xs">
            <div className="bg-[#0e0f12] p-3.5">
              <span className="text-neutral-500 block text-[10px] uppercase">LOCATION</span>
              <span className="text-white font-semibold flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-[#f25822]" />
                {project.location}
              </span>
            </div>
            <div className="bg-[#0e0f12] p-3.5">
              <span className="text-neutral-500 block text-[10px] uppercase">SIZE</span>
              <span className="text-white font-semibold flex items-center gap-1 mt-0.5">
                <Maximize2 className="w-3 h-3 text-[#f25822]" />
                {project.sqFt}
              </span>
            </div>
            <div className="bg-[#0e0f12] p-3.5">
              <span className="text-neutral-500 block text-[10px] uppercase">COMPLETED</span>
              <span className="text-white font-semibold flex items-center gap-1 mt-0.5">
                <Calendar className="w-3 h-3 text-[#f25822]" />
                {project.completionYear}
              </span>
            </div>
            <div className="bg-[#0e0f12] p-3.5">
              <span className="text-neutral-500 block text-[10px] uppercase">ARCHITECT</span>
              <span className="text-white font-semibold truncate block mt-0.5">
                {project.architect}
              </span>
            </div>
          </div>

          {/* Hero Image Showcase */}
          <div className="relative h-64 sm:h-96 border border-neutral-800 overflow-hidden">
            <img
              src={project.heroImage}
              alt={project.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute top-4 right-4 bg-[#0e0f12]/90 backdrop-blur-md px-3 py-1.5 border border-neutral-800 font-mono text-xs text-[#f25822]">
              BUDGET BAND: {project.budgetBand}
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-3 gap-3">
            {project.keyMetrics.map((metric, idx) => (
              <div key={idx} className="bg-[#0e0f12] p-4 border border-neutral-800 text-center">
                <div className="text-2xl sm:text-3xl font-black font-display text-[#f25822]">{metric.value}</div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400 mt-1">{metric.label}</div>
              </div>
            ))}
          </div>

          {/* Scope Highlights */}
          <div>
            <h4 className="font-mono text-xs uppercase tracking-widest text-[#f25822] mb-3 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4" />
              <span>KEY CONSTRUCTION SCOPE HIGHLIGHTS</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {project.scopeHighlights.map((scope, idx) => (
                <div key={idx} className="flex items-start gap-2.5 bg-[#0e0f12] p-3 border border-neutral-800 text-xs text-neutral-300 font-sans">
                  <Check className="w-4 h-4 text-[#f25822] shrink-0 mt-0.5" />
                  <span>{scope}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Challenge & Solution */}
          <div className="bg-[#0e0f12] p-6 border border-neutral-800 space-y-4">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-red-400 font-bold block mb-1">
                PROJECT CHALLENGE:
              </span>
              <p className="text-xs text-neutral-300 font-sans leading-relaxed">
                {project.challengeSolution.challenge}
              </p>
            </div>
            <div className="pt-3 border-t border-neutral-800">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#f25822] font-bold block mb-1">
                TOPBUILD SITE EXECUTION:
              </span>
              <p className="text-xs text-neutral-300 font-sans leading-relaxed">
                {project.challengeSolution.solution}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Bottom Footer */}
        <div className="p-6 border-t border-neutral-800 bg-[#0e0f12] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-mono text-neutral-400">
            <ShieldCheck className="w-4 h-4 text-[#f25822]" />
            <span>ALBERTA COR CERTIFIED FIELD SITE</span>
          </div>

          <button
            onClick={() => {
              onClose();
              onOpenTenderWithScope(project.title);
            }}
            className="w-full sm:w-auto bg-[#f25822] hover:bg-[#d94816] text-white font-mono text-xs font-bold uppercase tracking-widest px-6 py-3 transition-all flex items-center justify-center gap-2 group"
          >
            <span>REQUEST SIMILAR PROJECT TENDER</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
};
