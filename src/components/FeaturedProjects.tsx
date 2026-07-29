import React, { useState } from 'react';
import { PROJECTS } from '../data/mockData';
import { CommercialProject, ServiceSector } from '../types';
import { ProjectModal } from './ProjectModal';
import { Building2, ArrowUpRight, Filter, MapPin, Maximize2 } from 'lucide-react';

interface FeaturedProjectsProps {
  onOpenTenderWithScope: (title: string) => void;
}

export const FeaturedProjects: React.FC<FeaturedProjectsProps> = ({ onOpenTenderWithScope }) => {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [selectedProject, setSelectedProject] = useState<CommercialProject | null>(null);

  const filters = [
    { id: 'all', label: 'ALL SECTORS' },
    { id: 'tenant-improvements', label: 'TENANT IMPROVEMENTS' },
    { id: 'industrial', label: 'INDUSTRIAL & LOGISTICS' },
    { id: 'retail', label: 'RETAIL & HOSPITALITY' },
    { id: 'base-building', label: 'BASE BUILDING' },
  ];

  const filteredProjects =
    activeFilter === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.sector === activeFilter);

  return (
    <section id="projects" className="py-24 bg-[#f8f9fa] text-[#111111] border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 border-b border-neutral-200 pb-8 gap-6">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-[#f25822] mb-2 font-bold flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5" />
              <span>[ SELECTED PORTFOLIO ]</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight font-display text-[#111111]">
              Calgary Portfolio
            </h2>
          </div>

          {/* Sector Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f.id}
                onClick={() => setActiveFilter(f.id)}
                className={`font-mono text-[11px] uppercase tracking-wider px-3.5 py-2 transition-all border ${
                  activeFilter === f.id
                    ? 'bg-[#111111] text-white border-[#111111] font-bold'
                    : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              onClick={() => setSelectedProject(project)}
              className="bg-white border border-neutral-200 hover:border-[#111111] transition-all cursor-pointer group flex flex-col justify-between overflow-hidden shadow-sm"
            >
              <div>
                {/* Project Header Spec Panel */}
                <div className="p-6 bg-neutral-900 text-white border-b border-neutral-800 flex flex-col justify-between">
                  <div className="flex items-center justify-between font-mono text-[11px] mb-3">
                    <span className="bg-[#f25822] text-white px-2 py-0.5 font-bold uppercase tracking-wider">
                      {project.clientCategory}
                    </span>
                    <span className="text-neutral-400 font-bold">
                      {project.completionYear}
                    </span>
                  </div>

                  <div className="font-mono text-xs text-neutral-300 flex items-center justify-between border-t border-neutral-800 pt-3">
                    <span>SIZE: <strong className="text-white">{project.sqFt}</strong></span>
                    <span>BUDGET: <strong className="text-[#f25822]">{project.budgetBand}</strong></span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-6">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-[#f25822] font-bold mb-1">
                    {project.clientCategory}
                  </div>
                  <h3 className="text-xl font-bold font-display uppercase tracking-tight text-[#111111] group-hover:text-[#f25822] transition-colors mb-2">
                    {project.title}
                  </h3>

                  <div className="flex items-center gap-2 text-xs text-neutral-500 font-mono mb-4">
                    <MapPin className="w-3.5 h-3.5 text-[#f25822] shrink-0" />
                    <span>{project.location}</span>
                  </div>

                  {/* Bullet Highlights */}
                  <ul className="space-y-1.5 border-t border-neutral-100 pt-3">
                    {project.scopeHighlights.slice(0, 2).map((item, idx) => (
                      <li key={idx} className="text-[11px] text-neutral-700 font-mono flex items-center gap-1.5 truncate">
                        <span className="w-1.5 h-1.5 bg-[#f25822]"></span>
                        <span className="truncate">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Card Footer Button */}
              <div className="p-4 bg-neutral-50 border-t border-neutral-100 font-mono text-xs uppercase font-bold text-[#111111] group-hover:text-[#f25822] flex items-center justify-between transition-colors">
                <span>VIEW CASE STUDY</span>
                <ArrowUpRight className="w-4 h-4 text-[#f25822]" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Project Inspector Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onOpenTenderWithScope={onOpenTenderWithScope}
      />
    </section>
  );
};
