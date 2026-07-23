import React, { useState } from 'react';
import { Calculator, ArrowRight, ShieldCheck, FileCheck, Clock, DollarSign } from 'lucide-react';
import { ServiceSector, EstimatorInputs, EstimatorResult } from '../types';

interface CommercialEstimatorProps {
  onSelectForTender: (params: { projectType: string; approxSqFt: string; estimatedBudget: string }) => void;
}

export const CommercialEstimator: React.FC<CommercialEstimatorProps> = ({ onSelectForTender }) => {
  const [inputs, setInputs] = useState<EstimatorInputs>({
    projectType: 'tenant-improvements',
    sqFt: 12000,
    finishLevel: 'executive',
    hasDemolition: true,
    timelineUrgency: 'standard',
  });

  const calculateEstimate = (data: EstimatorInputs): EstimatorResult => {
    // Base Calgary commercial rates per sq ft
    let baseMinRate = 85;
    let baseMaxRate = 130;

    switch (data.projectType) {
      case 'tenant-improvements':
        baseMinRate = 95;
        baseMaxRate = 160;
        break;
      case 'base-building':
        baseMinRate = 140;
        baseMaxRate = 220;
        break;
      case 'industrial':
        baseMinRate = 65;
        baseMaxRate = 110;
        break;
      case 'retail':
        baseMinRate = 120;
        baseMaxRate = 195;
        break;
      case 'pre-construction':
        baseMinRate = 15;
        baseMaxRate = 35;
        break;
    }

    // Finish multiplier
    let finishMultiplier = 1.0;
    if (data.finishLevel === 'executive') finishMultiplier = 1.35;
    if (data.finishLevel === 'custom-flagship') finishMultiplier = 1.75;

    // Demo addon
    const demoRate = data.hasDemolition ? 12 : 0;

    // Urgency multiplier
    const urgencyMultiplier = data.timelineUrgency === 'expedited' ? 1.15 : 1.0;

    const minPerSqFt = Math.round((baseMinRate * finishMultiplier + demoRate) * urgencyMultiplier);
    const maxPerSqFt = Math.round((baseMaxRate * finishMultiplier + demoRate) * urgencyMultiplier);

    const totalMin = Math.round((data.sqFt * minPerSqFt) / 1000) * 1000;
    const totalMax = Math.round((data.sqFt * maxPerSqFt) / 1000) * 1000;

    // Estimated weeks
    let baseWeeks = Math.max(6, Math.round(Math.sqrt(data.sqFt) * 0.11));
    if (data.timelineUrgency === 'expedited') {
      baseWeeks = Math.max(5, Math.round(baseWeeks * 0.75));
    }

    const permits = [
      'City of Calgary Commercial Building Permit',
      'Electrical Trade Permit (Master Contractor)',
      'HVAC/Plumbing Trade Permit',
    ];
    if (data.projectType === 'retail' || data.projectType === 'tenant-improvements') {
      permits.push('Calgary Development Permit (DP / Change of Use)');
    }
    if (data.projectType === 'industrial') {
      permits.push('Calgary Fire Department Hazardous Material Storage Permit');
    }

    return {
      minCost: totalMin,
      maxCost: totalMax,
      costPerSqFtRange: `$${minPerSqFt} – $${maxPerSqFt} / SF`,
      estimatedWeeks: baseWeeks,
      requiredPermits: permits,
    };
  };

  const result = calculateEstimate(inputs);

  const handleApplyToTender = () => {
    const formattedBudget = `$${(result.minCost / 1000).toFixed(0)}k – $${(result.maxCost / 1000).toFixed(0)}k CAD`;
    onSelectForTender({
      projectType: inputs.projectType,
      approxSqFt: `${inputs.sqFt.toLocaleString()} SF`,
      estimatedBudget: formattedBudget,
    });
  };

  return (
    <section id="estimator" className="py-24 bg-[#0e0f12] text-white border-t border-neutral-800 relative overflow-hidden">
      {/* Background Architectural Grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-30 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 border-b border-neutral-800 pb-8">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#f25822] mb-3">
              <Calculator className="w-3.5 h-3.5" />
              <span>[ CALGARY COMMERCIAL ESTIMATOR ]</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight font-display text-white">
              COMMERCIAL BUDGET & TIMELINE ESTIMATOR
            </h2>
          </div>
          <p className="mt-4 md:mt-0 text-neutral-400 text-sm max-w-md font-sans">
            Configure your commercial project parameters below to generate a preliminary Calgary market budget range, construction duration, and permit checklist.
          </p>
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls Column */}
          <div className="lg:col-span-7 bg-[#15171c] border border-neutral-800 p-6 sm:p-8 space-y-8">
            {/* 01. Project Sector */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-3">
                01. COMMERCIAL SECTOR / SCOPE
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { id: 'tenant-improvements', label: 'Tenant Improvements' },
                  { id: 'base-building', label: 'Base Building & Shell' },
                  { id: 'industrial', label: 'Industrial & Logistics' },
                  { id: 'retail', label: 'Retail & Hospitality' },
                  { id: 'pre-construction', label: 'Pre-Construction' },
                ].map((sector) => (
                  <button
                    key={sector.id}
                    type="button"
                    onClick={() => setInputs({ ...inputs, projectType: sector.id as ServiceSector })}
                    className={`px-3 py-3 text-xs font-mono uppercase tracking-wider text-left transition-all border ${
                      inputs.projectType === sector.id
                        ? 'bg-[#f25822] text-white border-[#f25822] font-semibold'
                        : 'bg-[#0e0f12] text-neutral-300 border-neutral-800 hover:border-neutral-600'
                    }`}
                  >
                    {sector.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 02. Square Footage */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="text-xs font-mono uppercase tracking-wider text-neutral-400">
                  02. APPROXIMATE SPACE SIZE (SQ FT)
                </label>
                <div className="font-mono text-base font-bold text-[#f25822]">
                  {inputs.sqFt.toLocaleString()} SF
                </div>
              </div>
              <input
                type="range"
                min="1500"
                max="80000"
                step="500"
                value={inputs.sqFt}
                onChange={(e) => setInputs({ ...inputs, sqFt: Number(e.target.value) })}
                className="w-full h-2 bg-neutral-800 rounded-none appearance-none cursor-pointer accent-[#f25822]"
              />
              <div className="flex justify-between text-[11px] font-mono text-neutral-500 mt-2">
                <span>1,500 SF</span>
                <span>25,000 SF</span>
                <span>50,000 SF</span>
                <span>80,000 SF+</span>
              </div>
            </div>

            {/* 03. Finish Specification Level */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-3">
                03. SPECIFICATION & FINISH LEVEL
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'standard', title: 'STANDARD COMMERCIAL', desc: 'Functional spec, carpet tiles, standard M/E/P, acoustic ceiling.' },
                  { id: 'executive', title: 'EXECUTIVE SUITE', desc: 'Glass partitions, architectural millwork, feature lighting, polished floor.' },
                  { id: 'custom-flagship', title: 'FLAGSHIP / CUSTOM', desc: 'High-end custom glazing, acoustic ceilings, server room, premium finishes.' },
                ].map((lvl) => (
                  <div
                    key={lvl.id}
                    onClick={() => setInputs({ ...inputs, finishLevel: lvl.id as any })}
                    className={`p-4 border cursor-pointer transition-all ${
                      inputs.finishLevel === lvl.id
                        ? 'border-[#f25822] bg-[#f25822]/10'
                        : 'border-neutral-800 bg-[#0e0f12] hover:border-neutral-700'
                    }`}
                  >
                    <div className="text-xs font-bold font-mono text-white mb-1 uppercase">{lvl.title}</div>
                    <p className="text-[11px] text-neutral-400 leading-snug font-sans">{lvl.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 04. Additional Variables */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-neutral-800">
              {/* Demolition Switch */}
              <label className="flex items-center gap-3 p-3 border border-neutral-800 bg-[#0e0f12] cursor-pointer">
                <input
                  type="checkbox"
                  checked={inputs.hasDemolition}
                  onChange={(e) => setInputs({ ...inputs, hasDemolition: e.target.checked })}
                  className="w-4 h-4 accent-[#f25822] rounded-none"
                />
                <span className="text-xs font-mono uppercase text-neutral-300">
                  REQUIRES DEMOLITION / STRIP-OUT
                </span>
              </label>

              {/* Urgency Switch */}
              <label className="flex items-center gap-3 p-3 border border-neutral-800 bg-[#0e0f12] cursor-pointer">
                <input
                  type="checkbox"
                  checked={inputs.timelineUrgency === 'expedited'}
                  onChange={(e) => setInputs({ ...inputs, timelineUrgency: e.target.checked ? 'expedited' : 'standard' })}
                  className="w-4 h-4 accent-[#f25822] rounded-none"
                />
                <span className="text-xs font-mono uppercase text-neutral-300">
                  FAST-TRACK / NIGHT SHIFT SCHEDULE
                </span>
              </label>
            </div>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-5 bg-[#1a1d24] border border-[#f25822] p-6 sm:p-8 relative">
            {/* Top Accent Stripe */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-[#f25822]" />

            <div className="font-mono text-xs text-[#f25822] uppercase tracking-[0.2em] mb-2">
              [ ESTIMATED CALGARY BUDGET ]
            </div>
            
            {/* Price Output */}
            <div className="mb-6">
              <div className="text-3xl sm:text-4xl lg:text-5xl font-black font-display text-white tracking-tight">
                ${(result.minCost / 1000).toFixed(0)}k – ${(result.maxCost / 1000).toFixed(0)}k
                <span className="text-xs font-mono font-normal text-neutral-400 ml-2 uppercase">CAD</span>
              </div>
              <div className="text-xs font-mono text-neutral-400 mt-2 flex items-center gap-2">
                <DollarSign className="w-3.5 h-3.5 text-[#f25822]" />
                <span>Estimated Unit Cost: <strong className="text-white">{result.costPerSqFtRange}</strong></span>
              </div>
            </div>

            <div className="space-y-4 border-t border-b border-neutral-800 py-6 my-6">
              {/* Duration */}
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#f25822] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-mono uppercase text-neutral-400">ESTIMATED CONSTRUCTION DURATION</div>
                  <div className="text-lg font-bold text-white font-mono">{result.estimatedWeeks} WEEKS</div>
                  <div className="text-[11px] text-neutral-400">Excludes long-lead equipment procurement phase</div>
                </div>
              </div>

              {/* Calgary Permit Requirements */}
              <div className="flex items-start gap-3 pt-2">
                <FileCheck className="w-4 h-4 text-[#f25822] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-mono uppercase text-neutral-400 mb-1">MUNICIPAL PERMITS INCLUDED</div>
                  <ul className="space-y-1">
                    {result.requiredPermits.map((permit, i) => (
                      <li key={i} className="text-xs text-neutral-300 font-sans flex items-center gap-1.5">
                        <span className="w-1 h-1 bg-[#f25822] inline-block"></span>
                        {permit}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Safety Assurance */}
              <div className="flex items-start gap-3 pt-2">
                <ShieldCheck className="w-4 h-4 text-[#f25822] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-mono uppercase text-neutral-400">ALBERTA COR SAFETY & LIABILITY</div>
                  <div className="text-xs text-neutral-300">Full $10M Commercial Liability + Builder's Risk Coverage</div>
                </div>
              </div>
            </div>

            {/* Action CTA */}
            <button
              onClick={handleApplyToTender}
              className="w-full bg-[#f25822] hover:bg-[#d94816] text-white font-mono text-xs uppercase font-bold tracking-widest py-4 px-6 transition-all flex items-center justify-center gap-3 group"
            >
              <span>SUBMIT ESTIMATE FOR FORMAL TENDER</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>

            <p className="text-[10px] font-mono text-neutral-500 text-center mt-3 uppercase tracking-wider">
              *Preliminary budget guidance only. Subject to detailed architectural drawing review.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
