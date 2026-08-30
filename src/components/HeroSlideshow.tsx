import React, { useState, useEffect, useCallback } from 'react';
import { NavPage, Project } from '../types';
import { useSiteContent } from '../context/SiteContentContext';
import { 
  ArrowRight, 
  ChevronLeft, 
  ChevronRight 
} from 'lucide-react';

interface HeroSlideshowProps {
  onNavigate: (page: NavPage) => void;
  onSelectProject: (project: Project) => void;
}

export const HeroSlideshow: React.FC<HeroSlideshowProps> = ({ 
  onNavigate, 
  onSelectProject 
}) => {
  const { content } = useSiteContent();
  const homeCopy = content.homeCopy;

  // Derive hero slides from projects where useInHeroSlideshow is true (or fallback to projects with cover image)
  const activeProjects = content.projects.filter(
    (p) => p.useInHeroSlideshow && p.heroImage
  );
  const fallbackProjects = content.projects.filter((p) => p.heroImage);
  const projectsToDisplay = activeProjects.length > 0 ? activeProjects : fallbackProjects.slice(0, 5);

  const heroSlides = projectsToDisplay.map((p) => ({
    id: p.id,
    image: p.heroImage,
    title: p.title,
    category: p.category,
    location: p.location,
    project: p,
  }));

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const nextSlide = useCallback(() => {
    if (heroSlides.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  }, [heroSlides.length]);

  const prevSlide = useCallback(() => {
    if (heroSlides.length === 0) return;
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  }, [heroSlides.length]);

  // Keep index within bounds if slides list changes
  useEffect(() => {
    if (currentSlide >= heroSlides.length) {
      setCurrentSlide(0);
    }
  }, [heroSlides.length, currentSlide]);

  // Auto-play slideshow according to admin-configured seconds (pauses when user hovers controls)
  useEffect(() => {
    if (isHovered || heroSlides.length <= 1) return;
    const intervalMs = Math.max(2000, (content.heroSlideshowInterval || 5.5) * 1000);
    const interval = setInterval(() => {
      nextSlide();
    }, intervalMs);
    return () => clearInterval(interval);
  }, [nextSlide, isHovered, heroSlides.length, content.heroSlideshowInterval]);

  const activeSlide = heroSlides[currentSlide] || heroSlides[0];

  return (
    <section 
      className="relative w-full min-h-[600px] h-[92vh] sm:h-screen flex flex-col justify-between bg-neutral-950 text-white overflow-hidden pt-24 sm:pt-28 pb-6 sm:pb-8 lg:pb-10"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Slideshow Background Layers with Smooth Cross-fade */}
      <div className="absolute inset-0 z-0">
        {heroSlides.map((slide, index) => {
          const isActive = index === currentSlide;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.title}
                className={`w-full h-full object-cover brightness-100 contrast-100 transition-transform duration-[7500ms] ease-out ${
                  isActive ? 'scale-105' : 'scale-100'
                }`}
                loading={index === 0 ? 'eager' : 'lazy'}
              />
            </div>
          );
        })}
        {/* Soft, minimal contrast vignette for text legibility without dimming the photo */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30 pointer-events-none" />
      </div>

      {/* Hero Main Content (Responsive Flow Container) */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 flex-1 flex flex-col justify-end pb-6 sm:pb-10">
        <div className="max-w-3xl space-y-3 sm:space-y-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[46px] font-extrabold tracking-tight leading-[1.12] text-white [text-shadow:_0_2px_14px_rgba(0,0,0,0.85)]">
            {homeCopy.heroHeadline || 'Commercial General Contractor'}
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-neutral-100 font-medium leading-relaxed max-w-2xl [text-shadow:_0_1px_8px_rgba(0,0,0,0.85)]">
            {homeCopy.heroSubheadline || 'Building Better Commercial Spaces Across Calgary.'}
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-start gap-4">
            <button
              onClick={() => {
                onNavigate('projects');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full sm:w-auto bg-[#F26B21] hover:bg-[#d95a18] text-white text-xs sm:text-sm font-semibold px-6 py-3 rounded-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:shadow-xl group"
            >
              <span>{homeCopy.heroCtaText || 'Explore Projects'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>

      {/* Hero Bottom Bar (Active Project Info + Scroll Indicator + Slide Controls) */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Slideshow Active Project Badge */}
        {activeSlide ? (
          <div 
            onClick={() => {
              const matchedProj = content.projects.find(p => p.id === activeSlide.id || p.title === activeSlide.title);
              if (matchedProj) {
                onSelectProject(matchedProj);
              } else {
                onNavigate('projects');
              }
            }}
            className="bg-black/75 hover:bg-black/90 backdrop-blur-md border border-white/15 hover:border-[#F26B21] rounded-sm px-4 sm:px-5 py-2.5 sm:py-3 transition-all cursor-pointer group shadow-xl max-w-full sm:max-w-md"
          >
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F26B21] animate-pulse shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] sm:text-xs uppercase font-extrabold tracking-widest text-neutral-300 truncate">
                  {activeSlide.category} • {activeSlide.location}
                </div>
                <div className="text-sm sm:text-base font-bold text-white group-hover:text-[#F26B21] transition-colors flex items-center justify-between gap-2">
                  <span className="truncate">{activeSlide.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform shrink-0" />
                </div>
              </div>
            </div>
          </div>
        ) : <div />}

        {/* Center Scroll Indicator (visible on lg screens) */}
        <div className="hidden lg:flex flex-col items-center gap-1.5 text-white/50 text-[10px] tracking-widest uppercase pointer-events-none">
          <span>Scroll</span>
          <div className="w-px h-5 bg-white/30 animate-pulse" />
        </div>

        {/* Slideshow Controls & Progress Dots */}
        {heroSlides.length > 1 && (
          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            {/* Progress Indicator Dots */}
            <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-3 py-2 rounded-sm border border-white/15">
              {heroSlides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`transition-all rounded-full cursor-pointer ${
                    idx === currentSlide
                      ? 'w-6 h-1.5 bg-[#F26B21]'
                      : 'w-1.5 h-1.5 bg-white/40 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>

            {/* Prev / Next Arrow Controls */}
            <div className="flex items-center gap-1">
              <button
                onClick={prevSlide}
                aria-label="Previous Slide"
                className="w-8 h-8 rounded-sm bg-black/60 hover:bg-black/90 backdrop-blur-md border border-white/15 text-white flex items-center justify-center hover:border-[#F26B21] hover:text-[#F26B21] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={nextSlide}
                aria-label="Next Slide"
                className="w-8 h-8 rounded-sm bg-black/60 hover:bg-black/90 backdrop-blur-md border border-white/15 text-white flex items-center justify-center hover:border-[#F26B21] hover:text-[#F26B21] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
