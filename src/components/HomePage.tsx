import React from 'react';
import { NavPage, Project, IndustryItem } from '../types';
import { useSiteContent } from '../context/SiteContentContext';
import { HeroSlideshow } from './HeroSlideshow';
import { 
  ArrowRight, 
  ArrowUpRight, 
  HardHat, 
  Building2, 
  Hammer, 
  ClipboardCheck,
  Wrench,
  Paintbrush,
  Ruler,
  ShieldCheck,
  Layers,
  Factory,
  Store,
  Briefcase,
  Phone, 
  Mail, 
  MapPin
} from 'lucide-react';

interface HomePageProps {
  onNavigate: (page: NavPage) => void;
  onSelectProject: (project: Project) => void;
  onSelectIndustry: (industry: IndustryItem) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ 
  onNavigate, 
  onSelectProject,
  onSelectIndustry 
}) => {
  const { content } = useSiteContent();
  const company = content.company;
  const homeCopy = content.homeCopy;
  const featuredProjects = content.projects.filter(p => p.featured !== false).slice(0, 6);
  const services = content.services;
  const industries = content.industries;

  const getServiceIcon = (iconName: string) => {
    switch (iconName) {
      case 'HardHat':
        return <HardHat className="w-7 h-7 text-[#F26B21]" />;
      case 'Building2':
        return <Building2 className="w-7 h-7 text-[#F26B21]" />;
      case 'Hammer':
        return <Hammer className="w-7 h-7 text-[#F26B21]" />;
      case 'Wrench':
        return <Wrench className="w-7 h-7 text-[#F26B21]" />;
      case 'Paintbrush':
        return <Paintbrush className="w-7 h-7 text-[#F26B21]" />;
      case 'Ruler':
        return <Ruler className="w-7 h-7 text-[#F26B21]" />;
      case 'ShieldCheck':
        return <ShieldCheck className="w-7 h-7 text-[#F26B21]" />;
      case 'Layers':
        return <Layers className="w-7 h-7 text-[#F26B21]" />;
      case 'Factory':
        return <Factory className="w-7 h-7 text-[#F26B21]" />;
      case 'Store':
        return <Store className="w-7 h-7 text-[#F26B21]" />;
      case 'Briefcase':
        return <Briefcase className="w-7 h-7 text-[#F26B21]" />;
      case 'ClipboardCheck':
      default:
        return <ClipboardCheck className="w-7 h-7 text-[#F26B21]" />;
    }
  };

  return (
    <div className="w-full bg-white">
      {/* 1. HERO SECTION WITH PROJECT SLIDESHOW */}
      <HeroSlideshow onNavigate={onNavigate} onSelectProject={onSelectProject} />

      {/* 2. FEATURED PROJECTS SECTION */}
      <section className="py-10 lg:py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-[#F26B21] text-xs font-bold uppercase tracking-wider block mb-1">
                Portfolio
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#111111]">
                {homeCopy.featuredProjectsTitle || 'Featured Projects'}
              </h2>
            </div>
            <button
              onClick={() => {
                onNavigate('projects');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-xs sm:text-sm font-semibold text-[#111111] hover:text-[#F26B21] transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
            >
              <span>View All Projects</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Clean 3-Column Photography Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
            {featuredProjects.map((project) => (
              <div
                key={project.id}
                onClick={() => onSelectProject(project)}
                className="group cursor-pointer flex flex-col space-y-2.5 bg-white border border-neutral-200 hover:border-neutral-900 rounded-sm p-3 transition-all duration-300 shadow-xs hover:shadow-md"
              >
                {/* Project Image Container */}
                <div className="relative aspect-[16/10] bg-neutral-100 overflow-hidden rounded-sm">
                  <img
                    src={project.heroImage}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute top-2.5 left-2.5 bg-white/95 text-[#111111] text-[10px] font-semibold px-2 py-0.5 rounded-sm uppercase tracking-wider backdrop-blur-xs">
                    {project.category}
                  </div>
                  {project.sqFt && (
                    <div className="absolute bottom-2.5 right-2.5 bg-black/80 text-white text-[10px] font-mono px-2 py-0.5 rounded-sm backdrop-blur-xs">
                      {project.sqFt}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                </div>

                {/* Minimal Meta */}
                <div className="flex items-baseline justify-between pt-0.5">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-[#111111] group-hover:text-[#F26B21] transition-colors line-clamp-1">
                      {project.title}
                    </h3>
                    <div className="flex items-center gap-1 text-[11px] text-neutral-500 mt-0.5">
                      <MapPin className="w-3 h-3 text-[#F26B21] shrink-0" />
                      <span className="truncate">{project.location}</span>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-neutral-400 group-hover:text-[#F26B21] flex items-center gap-0.5 transition-colors shrink-0">
                    Details <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. SERVICES SECTION */}
      <section className="py-10 lg:py-12 bg-[#F5F5F5] border-y border-neutral-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <span className="text-[#F26B21] text-xs font-bold uppercase tracking-wider block mb-1">
              {homeCopy.servicesEyebrow || 'Capabilities'}
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#111111]">
              {homeCopy.servicesTitle || 'Commercial Construction Services'}
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 mt-2 leading-relaxed">
              {homeCopy.servicesSubtitle || 'Commercial renovations and tenant improvements delivered with quality workmanship, reliable coordination, and attention to detail.'}
            </p>
          </div>

          {/* 4 Core Pillars Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {(homeCopy.homeServiceCards && homeCopy.homeServiceCards.length > 0 ? homeCopy.homeServiceCards : services.map(s => ({
              id: s.id,
              title: s.title,
              description: s.shortDescription,
              icon: s.icon
            }))).map((card, idx) => (
              <div
                key={card.id || `home-service-card-${idx}`}
                onClick={() => {
                  onNavigate('services');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="bg-white p-5 rounded-sm border border-neutral-200 hover:border-[#111111] transition-all duration-300 flex flex-col justify-between group cursor-pointer hover:shadow-md"
              >
                <div className="space-y-3">
                  <div className="w-9 h-9 rounded-sm bg-neutral-50 border border-neutral-200 flex items-center justify-center group-hover:bg-[#111111] group-hover:border-[#111111] transition-colors">
                    {getServiceIcon(card.icon)}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#111111] group-hover:text-[#F26B21] transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-xs text-neutral-600 mt-1.5 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-neutral-100 flex items-center gap-1 text-xs font-semibold text-neutral-500 group-hover:text-[#111111]">
                  <span>{homeCopy.servicesCardCtaText || 'Learn More'}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. INDUSTRIES SECTION */}
      <section className="py-10 lg:py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div className="max-w-2xl">
              <span className="text-[#F26B21] text-xs font-bold uppercase tracking-wider block mb-1">
                Sectors
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#111111]">
                {homeCopy.industriesTitle || 'Industries We Serve'}
              </h2>
              <p className="text-sm sm:text-base text-neutral-600 mt-2 leading-relaxed">
                {homeCopy.industriesSubtitle || 'Select an industry below to view code standards, mechanical requirements, and commercial execution details.'}
              </p>
            </div>
            <button
              onClick={() => {
                onNavigate('industries');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-xs sm:text-sm font-semibold text-[#111111] hover:text-[#F26B21] transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
            >
              <span>Explore All Industries</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Industry Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {industries.map((industry) => (
              <div
                key={industry.id}
                onClick={() => onSelectIndustry(industry)}
                className="group relative h-72 rounded-sm overflow-hidden bg-neutral-900 cursor-pointer shadow-xs"
              >
                <img
                  src={industry.heroImage}
                  alt={industry.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-80 group-hover:opacity-70"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-5 text-white">
                  <span className="text-[#F26B21] text-xs font-semibold uppercase tracking-wider">
                    Sector
                  </span>
                  <h3 className="text-xl font-bold tracking-tight mt-0.5 group-hover:text-[#F26B21] transition-colors">
                    {industry.title}
                  </h3>
                  <p className="text-xs text-neutral-300 mt-1 line-clamp-2 leading-relaxed">
                    {industry.shortDescription}
                  </p>
                  <div className="mt-3 pt-2 border-t border-white/20 flex items-center justify-between text-xs font-semibold text-white/90">
                    <span>View Specifications</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. ABOUT PREVIEW SECTION */}
      <section className="py-10 lg:py-12 bg-[#F5F5F5] border-t border-neutral-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="space-y-3.5">
              <span className="text-[#F26B21] text-xs font-bold uppercase tracking-wider block">
                {homeCopy.aboutPreviewEyebrow || `ABOUT ${company.name.toUpperCase()}`}
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#111111] leading-tight">
                {homeCopy.aboutPreviewTitle || 'Craftsmanship, Transparency & Calgary Reliability'}
              </h2>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                {homeCopy.aboutPreviewText1}
              </p>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                {homeCopy.aboutPreviewText2}
              </p>
              <div className="pt-1">
                <button
                  onClick={() => {
                    onNavigate('about');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="bg-[#111111] hover:bg-[#F26B21] text-white text-xs font-semibold px-6 py-3 rounded-sm transition-colors duration-200 inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>{homeCopy.aboutPreviewCtaText || 'Learn More'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right Photography Column */}
            <div className="relative aspect-[4/3] bg-neutral-200 rounded-sm overflow-hidden shadow-xs border border-neutral-200">
              <img
                src={homeCopy.aboutPreviewImage || 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1600&q=85'}
                alt="Commercial Jobsite Craftsmanship"
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md p-3.5 rounded-sm border border-neutral-200 shadow-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#F26B21]" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                    {homeCopy.aboutPreviewBadge}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CONTACT CTA SECTION */}
      <section className="py-10 lg:py-12 bg-[#111111] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <span className="text-[#F26B21] text-xs font-bold uppercase tracking-wider block">
                Start Your Project
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                {homeCopy.ctaTitle || 'Ready to Build Your Next Commercial Space?'}
              </h2>
              <p className="text-sm sm:text-base text-neutral-300 max-w-2xl leading-relaxed">
                {homeCopy.ctaSubtitle || 'Connect with our Calgary pre-construction and estimating team to discuss your project scope, budget models, or drawing reviews.'}
              </p>

              {/* Direct Quick Contact Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="flex items-center gap-3.5 bg-neutral-900/90 border border-neutral-800 p-4 rounded-sm">
                  <div className="w-9 h-9 rounded-full bg-neutral-800 flex items-center justify-center text-[#F26B21] shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] text-neutral-400 block font-medium">Direct Phone</span>
                    <a href={`tel:${company.phone}`} className="text-sm font-bold text-white hover:text-[#F26B21] transition-colors">
                      {company.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 bg-neutral-900/90 border border-neutral-800 p-4 rounded-sm">
                  <div className="w-9 h-9 rounded-full bg-neutral-800 flex items-center justify-center text-[#F26B21] shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] text-neutral-400 block font-medium">Direct Email</span>
                    <a href={`mailto:${company.email}`} className="text-sm font-bold text-white hover:text-[#F26B21] transition-colors">
                      {company.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col justify-center items-start lg:items-end gap-3">
              <button
                onClick={() => {
                  onNavigate('contact');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full sm:w-auto bg-[#F26B21] hover:bg-[#d95a18] text-white text-xs font-semibold px-6 py-3.5 rounded-sm transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-lg text-center"
              >
                <span>Contact {company.name}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-[11px] text-neutral-400 text-center sm:text-left lg:text-right">
                Based in Calgary • Prompt Estimating Turnaround
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
