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
  const heroSlides = content.heroSlides.length > 0 ? content.heroSlides : [];
  const homeCopy = content.homeCopy;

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

  // Auto-play slideshow every 5.5 seconds (pauses when user hovers controls)
  useEffect(() => {
    if (isHovered || heroSlides.length <= 1) return;
    const interval = setInterval(() => {
      nextSlide();
    }, 5500);
    return () => clearInterval(interval);
  }, [nextSlide, isHovered, heroSlides.length]);

  const activeSlide = heroSlides[currentSlide] || heroSlides[0];

  return (
    <section 
      className="relative w-full h-screen min-h-[640px] flex items-center justify-center bg-neutral-950 text-white overflow-hidden"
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
        <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/20 pointer-events-none" />
      </div>

      {/* Hero Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left w-full mt-[30vh] sm:mt-[45vh]">
        <div className="max-w-3xl space-y-4">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.1] text-white [text-shadow:_0_2px_12px_rgba(0,0,0,0.8)]">
            {homeCopy.heroHeadline || 'Commercial General Contractor'}
          </h1>
          <p className="text-sm sm:text-lg text-neutral-100 font-medium leading-relaxed max-w-2xl [text-shadow:_0_1px_8px_rgba(0,0,0,0.8)]">
            {homeCopy.heroSubheadline || 'Building Better Commercial Spaces Across Calgary.'}
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center sm:items-start gap-4">
            <button
              onClick={() => {
                onNavigate('projects');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full sm:w-auto bg-[#F26B21] hover:bg-[#d95a18] text-white text-sm font-semibold px-6 py-3 rounded-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:shadow-xl"
            >
              <span>{homeCopy.heroCtaText || 'Explore Projects'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Slideshow Floating Project Info Badge (Bottom Left) */}
      {activeSlide && (
        <div className="absolute bottom-8 left-4 sm:left-8 lg:left-12 z-20 hidden sm:block">
          <div 
            onClick={() => {
              const matchedProj = content.projects.find(p => p.id === activeSlide.id || p.title === activeSlide.title);
              if (matchedProj) {
                onSelectProject(matchedProj);
              } else {
                onNavigate('projects');
              }
            }}
            className="bg-black/75 hover:bg-black/95 backdrop-blur-md border border-white/15 hover:border-[#F26B21] rounded-sm px-6 py-3.5 transition-all cursor-pointer group shadow-xl"
          >
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F26B21] animate-pulse" />
              <div>
                <div className="text-xs sm:text-sm uppercase font-extrabold tracking-widest text-neutral-300 mb-1">
                  {activeSlide.category} • {activeSlide.location}
                </div>
                <div className="text-base sm:text-lg font-bold text-white group-hover:text-[#F26B21] transition-colors flex items-center gap-2">
                  <span>{activeSlide.title}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slideshow Controls & Indicator (Bottom Right) */}
      {heroSlides.length > 1 && (
        <div className="absolute bottom-8 right-4 sm:right-8 lg:right-12 z-20 flex items-center gap-3">
          {/* Progress Indicator Dots */}
          <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-md px-3 py-2 rounded-sm border border-white/10">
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
              className="w-8 h-8 rounded-sm bg-black/50 hover:bg-black/80 backdrop-blur-md border border-white/15 text-white flex items-center justify-center hover:border-[#F26B21] hover:text-[#F26B21] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextSlide}
              aria-label="Next Slide"
              className="w-8 h-8 rounded-sm bg-black/50 hover:bg-black/80 backdrop-blur-md border border-white/15 text-white flex items-center justify-center hover:border-[#F26B21] hover:text-[#F26B21] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Center Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 hidden lg:flex flex-col items-center gap-2 text-white/50 text-[10px] tracking-widest uppercase pointer-events-none">
        <span>Scroll</span>
        <div className="w-px h-6 bg-white/20 animate-pulse" />
      </div>
    </section>
  );
};
