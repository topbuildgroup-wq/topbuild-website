import React from 'react';
import { COMPANY_INFO } from '../data/mockData';
import { ShieldCheck, CheckCircle2, ArrowUpRight } from 'lucide-react';

interface AboutPageProps {
  onOpenTenderModal: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onOpenTenderModal }) => {
  return (
    <div className="pt-24 pb-20 bg-[#f8f9fa] min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-neutral-200 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-[#f25822] font-mono text-xs uppercase tracking-widest font-bold mb-2">
            [ ABOUT TOPBUILD CONSTRUCTION GROUP ]
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#111111] tracking-tight font-display">
            Calgary Commercial General Contractor
          </h1>
          <p className="mt-3 text-neutral-600 max-w-3xl text-base leading-relaxed">
            Built on transparency, rigorous pre-construction planning, and uncompromising jobsite safety, TOPBUILD is a trusted general contracting partner for property managers, REITs, architects, and corporate clients across Alberta.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* Editorial Grid Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
          <div className="space-y-6">
            <div className="text-xs font-mono uppercase tracking-widest text-[#f25822] font-bold">
              01 / OUR PHILOSOPHY
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#111111] font-display">
              Precision Engineering Meets Commercial Craftsmanship
            </h2>
            <p className="text-sm text-neutral-700 leading-relaxed">
              In commercial construction, delays and cost overruns stem from poor pre-construction foresight and mismanaged sub-trades. TOPBUILD eliminates these friction points through disciplined schedule controls, clear budget baselines, and transparent communication.
            </p>
            <p className="text-sm text-neutral-700 leading-relaxed">
              Whether retrofitting a 50,000 sq ft downtown office suite, upgrading industrial warehouse bay logistics, or erecting a base-building shell, our project management team delivers on time and within target budgets.
            </p>

            <div className="pt-2 grid grid-cols-2 gap-4 font-mono text-xs">
              <div className="bg-white p-4 border border-neutral-200">
                <div className="text-2xl font-extrabold text-[#111111]">$140M+</div>
                <div className="text-neutral-500 text-[11px] mt-1">Commercial Value Delivered</div>
              </div>
              <div className="bg-white p-4 border border-neutral-200">
                <div className="text-2xl font-extrabold text-[#111111]">99.4%</div>
                <div className="text-neutral-500 text-[11px] mt-1">On-Schedule Milestone Rate</div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-neutral-200 p-8 shadow-sm space-y-6">
            <div className="text-xs font-mono uppercase tracking-widest text-[#f25822] font-bold">
              02 / ALBERTA COR SAFETY & COMPLIANCE
            </div>
            <div className="flex items-start gap-4">
              <div className="p-3 bg-neutral-100 border border-neutral-200 shrink-0">
                <ShieldCheck className="w-8 h-8 text-[#f25822]" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-[#111111] font-display">Certificate of Recognition (COR)</h3>
                <p className="text-xs text-neutral-600 mt-1 font-mono">Certificate #: {COMPANY_INFO.corNumber}</p>
              </div>
            </div>
            <p className="text-xs text-neutral-600 leading-relaxed">
              TOPBUILD maintains an active Alberta COR certification, ensuring that every project site adheres to strict Occupational Health & Safety (OH&S) standards, hazard assessments, zero-harm protocols, and comprehensive sub-contractor safety audits.
            </p>
            <div className="space-y-2 border-t border-neutral-100 pt-4 text-xs font-mono">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#f25822]" />
                <span>Zero LTI (Lost Time Injury) Target</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#f25822]" />
                <span>$10,000,000 Commercial General Liability</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#f25822]" />
                <span>WCB Alberta Active In Good Standing</span>
              </div>
            </div>
          </div>
        </div>

        {/* Core Values Section */}
        <div className="bg-white border border-neutral-200 p-8 sm:p-12 shadow-sm">
          <div className="text-[#f25822] font-mono text-xs uppercase tracking-widest font-bold mb-2">
            03 / OPERATIONAL STANDARDS
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#111111] font-display mb-8">
            Why Property Managers & Developers Choose TOPBUILD
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <div className="w-10 h-10 bg-neutral-100 border border-neutral-200 flex items-center justify-center font-mono font-bold text-[#111111]">
                01
              </div>
              <h3 className="font-bold text-base text-[#111111] font-display">Open-Book Estimating</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                No hidden markup tricks. We provide transparent trade breakdowns, sub-contractor quotes, and value engineering options upfront before contracts are finalized.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-10 h-10 bg-neutral-100 border border-neutral-200 flex items-center justify-center font-mono font-bold text-[#111111]">
                02
              </div>
              <h3 className="font-bold text-base text-[#111111] font-display">Dedicated Onsite Superintendent</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Every TOPBUILD project is managed by a full-time, experienced onsite superintendent dedicated exclusively to daily quality control, safety enforcement, and schedule tracking.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-10 h-10 bg-neutral-100 border border-neutral-200 flex items-center justify-center font-mono font-bold text-[#111111]">
                03
              </div>
              <h3 className="font-bold text-base text-[#111111] font-display">Vetted Sub-Trade Roster</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                We work exclusively with insured, COR-certified Calgary sub-contractors with proven track records in electrical, mechanical, drywall, glazing, and structural trades.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="bg-[#111111] text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="text-[#f25822] font-mono text-xs font-bold uppercase tracking-widest mb-1">
              [ DIRECT PRE-CONSTRUCTION INQUIRY ]
            </div>
            <h3 className="text-xl sm:text-3xl font-extrabold font-display">
              Ready to Discuss Your Calgary Commercial Project?
            </h3>
            <p className="text-xs text-neutral-400 mt-2 font-sans max-w-xl">
              Connect with our estimating team for budget validations, constructability reviews, or formal tender submissions.
            </p>
          </div>

          <button
            onClick={onOpenTenderModal}
            className="bg-[#f25822] hover:bg-[#d94816] text-white px-8 py-4 font-mono text-xs font-bold uppercase tracking-widest transition-all shrink-0 flex items-center gap-2"
          >
            <span>SUBMIT TENDER INQUIRY</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
