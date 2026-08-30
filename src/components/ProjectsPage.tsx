import React, { useState } from 'react';
import { Project, NavPage } from '../types';
import { useSiteContent } from '../context/SiteContentContext';
import { MapPin, ArrowUpRight, ArrowRight } from 'lucide-react';

interface ProjectsPageProps {
  onSelectProject: (project: Project) => void;
  onNavigate: (page: NavPage) => void;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ onSelectProject, onNavigate }) => {
  const { content } = useSiteContent();
  const allProjects = content.projects;
  const projectsCopy = content.projectsCopy || {
    pageEyebrow: 'COMMERCIAL PORTFOLIO',
    pageTitle: 'Selected Commercial Projects',
    pageSubtitle: 'Explore our portfolio of completed tenant fit-outs, industrial facilities, retail flagship stores, and commercial transformations across Calgary.',
    categories: ['Tenant Improvements', 'Office', 'Restaurant', 'Retail', 'Commercial Renovation', 'Industrial']
  };

  const [selectedFilter, setSelectedFilter] = useState<string>('All');

  // Configured categories list from CMS, plus any active project categories
  const configuredCategories = (projectsCopy.categories && projectsCopy.categories.length > 0)
    ? projectsCopy.categories
    : Array.from(new Set(allProjects.map((p) => p.category)));

  const allUniqueCategories = Array.from(new Set([...configuredCategories, ...allProjects.map((p) => p.category)])).filter(Boolean);

  const categories = [
    'All',
    ...allUniqueCategories
  ];

  const filteredProjects = selectedFilter === 'All'
    ? allProjects
    : allProjects.filter((p) => p.category === selectedFilter);

  return (
    <div className="w-full bg-white pt-24">
      {/* Page Title Section */}
      <section className="py-10 lg:py-12 bg-[#F5F5F5] border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-2">
            {projectsCopy.pageEyebrow && (
              <span className="text-[#F26B21] text-xs font-bold uppercase tracking-wider block">
                {projectsCopy.pageEyebrow}
              </span>
            )}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#111111] leading-tight">
              {projectsCopy.pageTitle || 'Selected Commercial Projects'}
            </h1>
            {projectsCopy.pageSubtitle && (
              <p className="text-base sm:text-lg text-neutral-600 leading-relaxed pt-1">
                {projectsCopy.pageSubtitle}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Filter Tabs & Grid */}
      <section className="py-8 lg:py-10 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category Filter Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar border-b border-neutral-200">
            {categories.map((category) => {
              const isActive = selectedFilter === category;
              return (
                <button
                  key={category}
                  onClick={() => setSelectedFilter(category)}
                  className={`text-xs font-semibold px-3.5 py-2 rounded-sm whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#111111] text-white shadow-xs'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 hover:text-[#111111]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* 3-Column Project Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                onClick={() => onSelectProject(project)}
                className="group cursor-pointer flex flex-col justify-between bg-white border border-neutral-200 hover:border-neutral-900 rounded-sm p-3.5 transition-all duration-300 shadow-xs hover:shadow-md"
              >
                <div>
                  {/* Hero Image */}
                  <div className="relative aspect-[16/10] bg-neutral-100 overflow-hidden rounded-sm mb-3">
                    <img
                      src={project.heroImage || 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80'}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute top-2.5 left-2.5 bg-white/95 text-[#111111] text-[10px] font-semibold px-2 py-0.5 rounded-sm uppercase tracking-wider backdrop-blur-xs shadow-xs">
                      {project.category}
                    </div>
                    {project.sqFt && (
                      <div className="absolute bottom-2.5 right-2.5 bg-black/80 text-white text-[10px] font-mono px-2 py-0.5 rounded-sm backdrop-blur-xs">
                        {project.sqFt}
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="space-y-1.5 px-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
                        <MapPin className="w-3.5 h-3.5 text-[#F26B21] shrink-0" />
                        <span className="truncate">{project.location}</span>
                      </div>
                      <span className="text-xs font-semibold text-[#F26B21] flex items-center gap-0.5 shrink-0 group-hover:underline">
                        View <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#111111] group-hover:text-[#F26B21] transition-colors line-clamp-1">
                      {project.title}
                    </h3>

                    <p className="text-xs text-neutral-600 leading-relaxed line-clamp-2">
                      {project.description}
                    </p>
                  </div>
                </div>

                {/* Scopes at bottom */}
                <div className="pt-3 mt-2.5 border-t border-neutral-100 flex flex-wrap gap-1.5 px-1">
                  {project.scopeOfWork.slice(0, 2).map((scope, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-medium bg-neutral-50 text-neutral-600 border border-neutral-200 px-2 py-0.5 rounded-sm truncate max-w-full"
                    >
                      {scope}
                    </span>
                  ))}
                  {project.scopeOfWork.length > 2 && (
                    <span className="text-[10px] font-medium text-neutral-400 self-center">
                      +{project.scopeOfWork.length - 2} more
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {filteredProjects.length === 0 && (
            <div className="text-center py-12 bg-neutral-50 rounded-sm border border-neutral-200">
              <p className="text-neutral-500 text-sm">No projects found in this category.</p>
              <button
                onClick={() => setSelectedFilter('All')}
                className="mt-3 text-xs font-bold text-[#F26B21] underline cursor-pointer"
              >
                View all projects
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-10 lg:py-12 bg-[#111111] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Have a commercial project in Calgary?
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300 max-w-xl mx-auto leading-relaxed">
            Our estimating team can review your drawings, provide preliminary constructability feedback, and prepare competitive cost models.
          </p>
          <div className="pt-1">
            <button
              onClick={() => {
                onNavigate('contact');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="bg-[#F26B21] hover:bg-[#d95a18] text-white text-xs font-semibold px-6 py-3 rounded-sm transition-colors inline-flex items-center gap-2 cursor-pointer shadow-md"
            >
              <span>Request a Commercial Quote</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
