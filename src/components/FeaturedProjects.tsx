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
    <section id="projects" className="py-24 bg-[#15171c] text-white border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 border-b border-neutral-800 pb-8 gap-6">
          <div>
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#f25822] mb-3 flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5" />
              <span>[ SELECTED PORTFOLIO ]</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight font-display text-white">
              CALGARY COMMERCIAL PROJECTS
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
                    ? 'bg-[#f25822] text-white border-[#f25822] font-semibold'
                    : 'bg-[#0e0f12] text-neutral-400 border-neutral-800 hover:border-neutral-600 hover:text-white'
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
              className="bg-[#0e0f12] border border-neutral-800 hover:border-[#f25822] transition-all cursor-pointer group flex flex-col justify-between overflow-hidden"
            >
              <div>
                {/* Project Thumbnail Image */}
                <div className="relative h-60 overflow-hidden border-b border-neutral-800">
                  <img
                    src={project.heroImage}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 filter brightness-95"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0e0f12] via-transparent to-transparent opacity-80" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 bg-[#0e0f12]/90 backdrop-blur-md px-2.5 py-1 border border-neutral-800 font-mono text-[10px] uppercase text-[#f25822]">
                    {project.completionYear}
                  </div>
                  <div className="absolute top-3 right-3 bg-[#0e0f12]/90 backdrop-blur-md px-2.5 py-1 border border-neutral-800 font-mono text-[10px] uppercase text-neutral-300">
                    {project.sqFt}
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-6">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400 mb-1">
                    {project.clientCategory}
                  </div>
                  <h3 className="text-xl font-bold font-display uppercase tracking-tight text-white group-hover:text-[#f25822] transition-colors mb-3">
                    {project.title}
                  </h3>

                  <div className="flex items-center gap-2 text-xs text-neutral-400 font-sans mb-4">
                    <MapPin className="w-3.5 h-3.5 text-[#f25822] shrink-0" />
                    <span>{project.location}</span>
                  </div>

                  {/* Bullet Highlights */}
                  <ul className="space-y-1.5 border-t border-neutral-800/80 pt-3">
                    {project.scopeHighlights.slice(0, 2).map((item, idx) => (
                      <li key={idx} className="text-[11px] text-neutral-300 font-mono flex items-center gap-1.5 truncate">
                        <span className="w-1 h-1 bg-[#f25822]"></span>
                        <span className="truncate">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Card Footer Button */}
              <div className="p-4 bg-[#15171c] border-t border-neutral-800 font-mono text-xs uppercase text-neutral-300 group-hover:text-[#f25822] flex items-center justify-between transition-colors">
                <span>INSPECT PROJECT CASE STUDY</span>
                <ArrowUpRight className="w-4 h-4 text-[#f25822] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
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
