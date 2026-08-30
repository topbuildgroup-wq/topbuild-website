import React from 'react';
import { NavPage, IndustryItem } from '../types';
import { useSiteContent } from '../context/SiteContentContext';
import { ArrowUpRight, ArrowRight } from 'lucide-react';

interface IndustriesPageProps {
  onSelectIndustry: (industry: IndustryItem) => void;
  onNavigate: (page: NavPage) => void;
}

export const IndustriesPage: React.FC<IndustriesPageProps> = ({ onSelectIndustry, onNavigate }) => {
  const { content } = useSiteContent();
  const industriesList = content.industries;

  return (
    <div className="w-full bg-white pt-24">
      {/* Page Header */}
      <section className="py-10 lg:py-12 bg-[#F5F5F5] border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-2">
            <span className="text-[#F26B21] text-xs font-bold uppercase tracking-wider block">
              Sectors & Environments
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#111111] leading-tight">
              {content.homeCopy?.industriesTitle || 'Industries We Serve'}
            </h1>
            <p className="text-base sm:text-lg text-neutral-600 leading-relaxed pt-1">
              {content.homeCopy?.industriesSubtitle || 'Select an industry below to view code standards, mechanical requirements, and commercial execution details.'}
            </p>
          </div>
        </div>
      </section>

      {/* Industries Grid */}
      <section className="py-8 lg:py-10 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
            {industriesList.map((industry) => (
              <div
                key={industry.id}
                onClick={() => onSelectIndustry(industry)}
                className="group relative h-96 rounded-sm overflow-hidden bg-neutral-900 cursor-pointer shadow-xs hover:shadow-xl transition-all duration-300 border border-neutral-200"
              >
                {/* Hero Background */}
                <img
                  src={industry.heroImage}
                  alt={industry.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 opacity-80 group-hover:opacity-65"
                  loading="lazy"
                />

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent flex flex-col justify-between p-6 text-white">
                  <div className="flex justify-between items-start">
                    <span className="bg-white/10 backdrop-blur-md text-[#F26B21] text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-sm">
                      Commercial Sector
                    </span>
                    <span className="w-8 h-8 rounded-full bg-white/10 group-hover:bg-[#F26B21] transition-colors flex items-center justify-center text-white">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>

                  <div>
                    <h3 className="text-2xl font-bold tracking-tight text-white group-hover:text-[#F26B21] transition-colors">
                      {industry.title}
                    </h3>
                    <p className="text-xs text-neutral-300 mt-2 line-clamp-2 leading-relaxed">
                      {industry.tagline}
                    </p>
                    <div className="mt-4 pt-3 border-t border-white/20 flex items-center gap-1.5 text-xs font-semibold text-white/90">
                      <span>View Sector Details</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-10 lg:py-12 bg-[#111111] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Planning a specialized commercial build?
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300 max-w-xl mx-auto leading-relaxed">
            Connect directly with our Calgary estimating and project management team to discuss your project specifications.
          </p>
          <div className="pt-1">
            <button
              onClick={() => {
                onNavigate('contact');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="bg-[#F26B21] hover:bg-[#d95a18] text-white text-xs font-semibold px-6 py-3 rounded-sm transition-colors inline-flex items-center gap-2 cursor-pointer shadow-md"
            >
              <span>Request a Consultation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
