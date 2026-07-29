import React, { useState } from 'react';
import { PROJECTS } from '../data/mockData';
import { CommercialProject } from '../types';
import { Search, MapPin, ArrowUpRight, CheckCircle2, X } from 'lucide-react';

interface ProjectsPageProps {
  onOpenTenderWithScope: (title: string) => void;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ onOpenTenderWithScope }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeProjectModal, setActiveProjectModal] = useState<CommercialProject | null>(null);

  const categories = [
    'All',
    'Tenant Improvements',
    'Base Building',
    'Industrial & Warehouse',
    'Retail & Hospitality',
  ];

  const filteredProjects = PROJECTS.filter((proj) => {
    const categoryMatch =
      selectedCategory === 'All' ||
      proj.clientCategory.toLowerCase().includes(selectedCategory.toLowerCase()) ||
      proj.sector.toLowerCase().includes(selectedCategory.toLowerCase()) ||
      (selectedCategory === 'Industrial & Warehouse' && (proj.sector === 'industrial' || proj.clientCategory.toLowerCase().includes('industrial'))) ||
      (selectedCategory === 'Retail & Hospitality' && (proj.sector === 'retail' || proj.clientCategory.toLowerCase().includes('retail')));

    const searchMatch =
      proj.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      proj.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      proj.clientCategory.toLowerCase().includes(searchQuery.toLowerCase()) ||
      proj.architect.toLowerCase().includes(searchQuery.toLowerCase());

    return categoryMatch && searchMatch;
  });

  return (
    <div className="pt-24 pb-20 bg-[#f8f9fa] min-h-screen">
      {/* Top Page Header */}
      <div className="bg-white border-b border-neutral-200 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="text-[#f25822] font-mono text-xs uppercase tracking-widest font-bold mb-2">
                [ PORTFOLIO / WORK ]
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-[#111111] tracking-tight font-display">
                Commercial Projects
              </h1>
              <p className="mt-3 text-neutral-600 max-w-2xl text-base leading-relaxed">
                Explore TOPBUILD’s completed commercial tenant improvements, base building revitalizations, corporate headquarters, and industrial logistics facilities across Calgary.
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono text-neutral-500 border-t md:border-t-0 pt-4 md:pt-0 border-neutral-200">
              <div>
                <span className="font-bold text-[#111111] text-base">{PROJECTS.length}+</span> Active Case Studies
              </div>
              <span>|</span>
              <div>
                <span className="font-bold text-[#111111] text-base">100%</span> COR Safety Certified
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white border border-neutral-200 p-4 sm:p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-xs font-mono tracking-wider transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#111111] text-white font-bold'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search project or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-neutral-50 border border-neutral-200 text-xs text-neutral-900 pl-9 pr-4 py-2.5 focus:outline-none focus:border-[#f25822] focus:bg-white"
            />
          </div>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="bg-white border border-neutral-200 group hover:border-[#111111] transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-md"
            >
              <div>
                {/* Spec Box */}
                <div className="p-5 bg-neutral-900 text-white border-b border-neutral-800 flex flex-col justify-between">
                  <div className="flex items-center justify-between font-mono text-[11px] mb-2">
                    <span className="bg-[#f25822] text-white px-2 py-0.5 font-bold uppercase tracking-wider">
                      {project.clientCategory}
                    </span>
                    <span className="text-neutral-400 font-bold">
                      {project.completionYear}
                    </span>
                  </div>
                  <div className="font-mono text-xs text-neutral-300 flex items-center justify-between border-t border-neutral-800 pt-2.5">
                    <span>SIZE: <strong className="text-white">{project.sqFt}</strong></span>
                    <span>BUDGET: <strong className="text-[#f25822]">{project.budgetBand}</strong></span>
                  </div>
                </div>

                {/* Info Container */}
                <div className="p-6">
                  <div className="flex items-center gap-2 text-xs font-mono text-neutral-500 mb-2">
                    <MapPin className="w-3.5 h-3.5 text-[#f25822]" />
                    <span>{project.location}</span>
                    <span>•</span>
                    <span>{project.sqFt}</span>
                  </div>

                  <h3 className="text-xl font-bold text-[#111111] font-display mb-2 group-hover:text-[#f25822] transition-colors">
                    {project.title}
                  </h3>

                  <div className="border-t border-neutral-100 pt-3 mt-3 flex flex-wrap gap-1.5">
                    {project.scopeHighlights.slice(0, 2).map((h, i) => (
                      <span key={i} className="text-[10px] font-mono bg-neutral-100 text-neutral-700 px-2 py-1">
                        ✓ {h}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="p-6 pt-0 border-t border-neutral-100 mt-4 flex items-center justify-between">
                <button
                  onClick={() => setActiveProjectModal(project)}
                  className="text-xs font-mono font-bold text-[#111111] hover:text-[#f25822] flex items-center gap-1"
                >
                  INSPECT CASE STUDY <ArrowUpRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => onOpenTenderWithScope(project.title)}
                  className="text-[11px] font-mono text-[#f25822] hover:underline font-bold"
                >
                  SIMILAR TENDER
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredProjects.length === 0 && (
          <div className="bg-white border border-neutral-200 text-center py-16 px-4">
            <p className="text-neutral-500 font-mono text-sm">No projects matching your search criteria.</p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-4 bg-[#111111] text-white px-4 py-2 font-mono text-xs uppercase tracking-wider font-bold"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Case Study Detailed Modal */}
      {activeProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white border border-neutral-300 max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-10 relative text-neutral-900 shadow-2xl">
            <button
              onClick={() => setActiveProjectModal(null)}
              className="absolute top-4 right-4 p-2 bg-neutral-100 hover:bg-[#111111] hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-[#f25822] font-mono text-xs uppercase tracking-widest font-bold mb-1">
              [ PROJECT CASE STUDY ]
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold font-display text-[#111111] mb-4">
              {activeProjectModal.title}
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-neutral-50 p-4 border border-neutral-200 mb-6 font-mono text-xs">
              <div>
                <span className="text-neutral-400 block text-[10px] uppercase font-bold">CATEGORY</span>
                <span className="font-bold text-[#111111]">{activeProjectModal.clientCategory}</span>
              </div>
              <div>
                <span className="text-neutral-400 block text-[10px] uppercase font-bold">LOCATION</span>
                <span className="font-bold text-[#111111]">{activeProjectModal.location}</span>
              </div>
              <div>
                <span className="text-neutral-400 block text-[10px] uppercase font-bold">SIZE</span>
                <span className="font-bold text-[#111111]">{activeProjectModal.sqFt}</span>
              </div>
              <div>
                <span className="text-neutral-400 block text-[10px] uppercase font-bold">COMPLETION</span>
                <span className="font-bold text-[#111111]">{activeProjectModal.completionYear}</span>
              </div>
            </div>

            <div className="mb-6 p-6 bg-neutral-900 text-white border border-neutral-800 font-mono text-xs space-y-3">
              <div className="flex items-center justify-between text-[#f25822] font-bold text-[11px] uppercase tracking-wider">
                <span>COMMERCIAL SCOPE SUMMARY & FINANCIAL GUIDANCE</span>
                <span>BUDGET BAND: {activeProjectModal.budgetBand}</span>
              </div>
              <p className="text-neutral-300 font-sans text-xs leading-relaxed">
                Architectural design by {activeProjectModal.architect}. Delivered under TOPBUILD Calgary general contracting protocols with zero lost time safety incidents and COR certification compliance.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-6">
              {activeProjectModal.keyMetrics.map((m, idx) => (
                <div key={idx} className="bg-neutral-50 p-4 border border-neutral-200 text-center">
                  <div className="text-2xl font-black font-display text-[#f25822]">{m.value}</div>
                  <div className="font-mono text-[10px] text-neutral-600 font-bold uppercase">{m.label}</div>
                </div>
              ))}
            </div>

            <div className="mb-8">
              <h4 className="font-mono text-xs uppercase tracking-wider text-[#f25822] font-bold mb-3">
                Key Scope Highlights & Deliverables
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeProjectModal.scopeHighlights.map((h, i) => (
                  <div key={i} className="flex items-center gap-2 bg-neutral-50 p-2.5 border border-neutral-200 text-xs font-mono">
                    <CheckCircle2 className="w-4 h-4 text-[#f25822] shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-neutral-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-neutral-500 font-mono">
                Architect / Consultant: <span className="text-neutral-900 font-bold">{activeProjectModal.architect}</span>
              </div>
              <button
                onClick={() => {
                  const title = activeProjectModal.title;
                  setActiveProjectModal(null);
                  onOpenTenderWithScope(title);
                }}
                className="w-full sm:w-auto bg-[#111111] hover:bg-[#f25822] text-white px-6 py-3 font-mono text-xs uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-2"
              >
                <span>REQUEST TENDER FOR SIMILAR SCOPE</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
