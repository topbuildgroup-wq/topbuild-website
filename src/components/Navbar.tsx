import React, { useState, useEffect } from 'react';
import { NavPage } from '../types';
import { TopBuildLogo } from './TopBuildLogo';
import { Instagram, Facebook, Menu, X, ArrowUpRight } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

interface NavbarProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { content } = useSiteContent();
  const company = content.company;

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Is transparent only when on home page and not scrolled down
  const isTransparent = currentPage === 'home' && !isScrolled && !mobileMenuOpen;

  const navLinks: { label: string; page: NavPage }[] = [
    { label: 'About', page: 'about' },
    { label: 'Projects', page: 'projects' },
    { label: 'Services', page: 'services' },
    { label: 'Industries', page: 'industries' },
    { label: 'Contact', page: 'contact' },
  ];

  const handleLinkClick = (page: NavPage) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const headerCtaText = company.headerCtaText || 'Get In Touch';
  const headerCtaLink = company.headerCtaLink || 'contact';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isTransparent
          ? 'bg-transparent text-white py-6 border-b border-white/10'
          : 'bg-white/95 backdrop-blur-md text-[#111111] py-4 shadow-xs border-b border-neutral-200'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <button
            onClick={() => handleLinkClick('home')}
            className="flex items-center gap-2 text-left focus:outline-none group cursor-pointer"
            aria-label={`${company.name} Home`}
          >
            <TopBuildLogo variant={isTransparent ? 'light' : 'dark'} position="header" />
          </button>

          {/* Right Group: Desktop Nav Items + Socials & Direct Contact CTA */}
          <div className="hidden md:flex items-center gap-6 lg:gap-8">
            {/* Desktop Nav Items */}
            <nav className="flex items-center gap-6 lg:gap-8">
              {navLinks.map((link) => {
                const isActive = currentPage === link.page;
                return (
                  <button
                    key={link.page}
                    onClick={() => handleLinkClick(link.page)}
                    className={`text-sm tracking-wide font-bold transition-all cursor-pointer relative py-1 drop-shadow-xs ${
                      isActive
                        ? isTransparent
                          ? 'text-white font-extrabold'
                          : 'text-[#111111] font-extrabold'
                        : isTransparent
                        ? 'text-white hover:text-[#F26B21]'
                        : 'text-neutral-800 hover:text-[#F26B21]'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#F26B21] rounded-full" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Socials & Direct Contact CTA */}
            <div className="flex items-center gap-4 lg:gap-5">
              <div className="flex items-center gap-2">
                {company.social?.instagram && (
                  <a
                    href={company.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className={`p-1.5 transition-colors cursor-pointer ${
                      isTransparent
                        ? 'text-white/80 hover:text-[#F26B21]'
                        : 'text-neutral-600 hover:text-[#F26B21]'
                    }`}
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                )}
                {company.social?.facebook && (
                  <a
                    href={company.social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className={`p-1.5 transition-colors cursor-pointer ${
                      isTransparent
                        ? 'text-white/80 hover:text-[#F26B21]'
                        : 'text-neutral-600 hover:text-[#F26B21]'
                    }`}
                  >
                    <Facebook className="w-4 h-4" />
                  </a>
                )}
              </div>

              <div className={`h-4 w-px ${isTransparent ? 'bg-white/20' : 'bg-neutral-300'}`} />

              <button
                onClick={() => handleLinkClick(headerCtaLink)}
                className="text-xs font-bold px-4 py-2.5 rounded-sm transition-all duration-200 cursor-pointer flex items-center gap-1.5 bg-[#F26B21] hover:bg-[#d95813] text-white shadow-xs hover:shadow-md"
              >
                <span>{headerCtaText}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex md:hidden items-center gap-2.5">
            <button
              onClick={() => handleLinkClick(headerCtaLink)}
              className="text-xs font-bold px-3 py-1.5 rounded-sm bg-[#F26B21] text-white hover:bg-[#d95813] transition-colors"
            >
              {headerCtaText}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-sm focus:outline-none ${
                isTransparent ? 'text-white' : 'text-[#111111]'
              }`}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white text-[#111111] border-b border-neutral-200 px-6 py-6 space-y-4 shadow-xl">
          <nav className="flex flex-col space-y-3">
            {navLinks.map((link) => {
              const isActive = currentPage === link.page;
              return (
                <button
                  key={link.page}
                  onClick={() => handleLinkClick(link.page)}
                  className={`text-left text-base py-2 flex items-center justify-between ${
                    isActive ? 'font-bold text-[#F26B21]' : 'text-neutral-700'
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && <span className="w-2 h-2 rounded-full bg-[#F26B21]" />}
                </button>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-neutral-200 flex items-center justify-between">
            <div className="flex items-center gap-4">
              {company.social?.instagram && (
                <a
                  href={company.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-neutral-600 hover:text-[#F26B21]"
                >
                  <Instagram className="w-5 h-5" />
                </a>
              )}
              {company.social?.facebook && (
                <a
                  href={company.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-neutral-600 hover:text-[#F26B21]"
                >
                  <Facebook className="w-5 h-5" />
                </a>
              )}
            </div>

            <a
              href={`tel:${company.phone}`}
              className="text-xs font-semibold text-neutral-800 hover:text-[#F26B21]"
            >
              {company.phone}
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
