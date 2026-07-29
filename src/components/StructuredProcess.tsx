import React from 'react';
import { PROCESS_STEPS } from '../data/mockData';
import { CheckCircle2, ArrowRight, ShieldCheck, ClipboardCheck } from 'lucide-react';

interface StructuredProcessProps {
  onOpenTenderModal: () => void;
}

export const StructuredProcess: React.FC<StructuredProcessProps> = ({ onOpenTenderModal }) => {
  return (
    <section id="process" className="py-24 bg-white text-[#111111] border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-neutral-200 pb-8">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-[#f25822] mb-2 font-bold flex items-center gap-2">
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>[ EXECUTION METHODOLOGY ]</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight font-display text-[#111111]">
              Structured 4-Step Process
            </h2>
          </div>
          <p className="mt-4 md:mt-0 text-neutral-600 text-sm max-w-md font-sans leading-relaxed">
            A disciplined, step-by-step commercial construction framework designed to protect client budgets, enforce project timelines, and guarantee quality turnover.
          </p>
        </div>

        {/* Process Timeline Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PROCESS_STEPS.map((step) => (
            <div
              key={step.number}
              className="bg-neutral-50 p-6 sm:p-8 border border-neutral-200 flex flex-col justify-between hover:border-[#111111] transition-all shadow-sm group"
            >
              <div>
                {/* Number & Duration */}
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-neutral-200">
                  <span className="font-mono text-3xl font-black text-[#f25822]">
                    {step.number}
                  </span>
                  <span className="font-mono text-[10px] uppercase font-bold tracking-wider bg-white text-neutral-800 px-2.5 py-1 border border-neutral-200">
                    {step.durationEstimate}
                  </span>
                </div>

                {/* Step Titles */}
                <h3 className="text-lg font-bold font-display uppercase tracking-tight text-[#111111] mb-1 group-hover:text-[#f25822] transition-colors">
                  {step.title}
                </h3>
                <div className="font-mono text-xs text-[#f25822] font-bold mb-3">
                  {step.subtitle}
                </div>

                <p className="text-xs text-neutral-600 font-sans leading-relaxed mb-6">
                  {step.description}
                </p>

                {/* Key Outputs */}
                <div>
                  <div className="font-mono text-[10px] uppercase font-bold text-neutral-500 tracking-wider mb-2">
                    CLIENT DELIVERABLES:
                  </div>
                  <ul className="space-y-2">
                    {step.keyOutputs.map((output, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-neutral-800 font-sans">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#f25822] shrink-0 mt-0.5" />
                        <span>{output}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Bottom Footer Accent */}
              <div className="mt-8 pt-4 border-t border-neutral-200 flex items-center justify-between text-[10px] font-mono text-neutral-400 uppercase tracking-widest">
                <span>PHASE {step.number} COMPLETE</span>
                <span className="w-1.5 h-1.5 bg-[#f25822]"></span>
              </div>
            </div>
          ))}
        </div>

        {/* Process Bottom CTA */}
        <div className="mt-12 bg-[#111111] text-white p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
          <div className="flex items-center gap-4">
            <ShieldCheck className="w-8 h-8 text-[#f25822] shrink-0" />
            <div>
              <h4 className="text-base font-bold font-display uppercase text-white">
                READY TO INITIATE PHASE 01 PRE-CONSTRUCTION?
              </h4>
              <p className="text-xs text-neutral-400 font-sans">
                Submit your architectural drawings or preliminary scope for a guaranteed commercial tender estimate.
              </p>
            </div>
          </div>

          <button
            onClick={onOpenTenderModal}
            className="bg-[#f25822] hover:bg-[#d94816] text-white font-mono text-xs font-bold uppercase tracking-wider py-3.5 px-6 shrink-0 transition-all flex items-center gap-2"
          >
            <span>SUBMIT TENDER PACKAGE</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
