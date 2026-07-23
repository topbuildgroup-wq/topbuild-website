import React from 'react';
import { PROCESS_STEPS } from '../data/mockData';
import { CheckCircle2, ArrowRight, ShieldCheck, ClipboardCheck } from 'lucide-react';

interface StructuredProcessProps {
  onOpenTenderModal: () => void;
}

export const StructuredProcess: React.FC<StructuredProcessProps> = ({ onOpenTenderModal }) => {
  return (
    <section id="process" className="py-24 bg-[#0e0f12] text-white border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 border-b border-neutral-800 pb-8">
          <div>
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#f25822] mb-3 flex items-center gap-2">
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>[ EXECUTION METHODOLOGY ]</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight font-display text-white">
              STRUCTURED 4-STEP PROCESS
            </h2>
          </div>
          <p className="mt-4 md:mt-0 text-neutral-400 text-sm max-w-md font-sans">
            A disciplined, step-by-step commercial construction framework designed to protect client budgets, enforce project timelines, and guarantee quality turnover.
          </p>
        </div>

        {/* Process Timeline Steps */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-px bg-neutral-800 border border-neutral-800">
          {PROCESS_STEPS.map((step) => (
            <div
              key={step.number}
              className="bg-[#15171c] p-6 sm:p-8 flex flex-col justify-between hover:bg-[#1a1d24] transition-all group"
            >
              <div>
                {/* Number & Duration */}
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-neutral-800">
                  <span className="font-mono text-4xl font-black text-[#f25822]">
                    {step.number}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider bg-[#0e0f12] text-neutral-300 px-2.5 py-1 border border-neutral-800">
                    {step.durationEstimate}
                  </span>
                </div>

                {/* Step Titles */}
                <h3 className="text-lg font-bold font-display uppercase tracking-tight text-white mb-1 group-hover:text-[#f25822] transition-colors">
                  {step.title}
                </h3>
                <div className="font-mono text-xs text-[#f25822] mb-4">
                  {step.subtitle}
                </div>

                <p className="text-xs text-neutral-300 font-sans leading-relaxed mb-6">
                  {step.description}
                </p>

                {/* Key Outputs */}
                <div>
                  <div className="font-mono text-[10px] uppercase text-neutral-400 tracking-wider mb-2">
                    CLIENT DELIVERABLES:
                  </div>
                  <ul className="space-y-2">
                    {step.keyOutputs.map((output, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-neutral-300 font-sans">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#f25822] shrink-0 mt-0.5" />
                        <span>{output}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Bottom Footer Accent */}
              <div className="mt-8 pt-4 border-t border-neutral-800 flex items-center justify-between text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
                <span>PHASE {step.number} COMPLETE</span>
                <span className="w-1.5 h-1.5 bg-[#f25822]"></span>
              </div>
            </div>
          ))}
        </div>

        {/* Process Bottom CTA */}
        <div className="mt-12 bg-[#15171c] p-8 border border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-6">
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
            className="bg-[#f25822] hover:bg-[#d94816] text-white font-mono text-xs font-bold uppercase tracking-widest py-3.5 px-6 shrink-0 transition-all flex items-center gap-2 group"
          >
            <span>SUBMIT TENDER PACKAGE</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </section>
  );
};
