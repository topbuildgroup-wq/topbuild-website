import React, { useState, useEffect } from 'react';
import { Phone, Menu, X, ArrowUpRight, MapPin } from 'lucide-react';
import { TopBuildLogo } from './TopBuildLogo';
import { COMPANY_INFO } from '../data/mockData';

interface HeaderProps {
  onOpenTenderModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenTenderModal }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: '01 / SERVICES', href: '#services' },
    { name: '02 / PROJECTS', href: '#projects' },
    { name: '03 / PROCESS', href: '#process' },
    { name: '04 / ESTIMATOR', href: '#estimator' },
    { name: '05 / ABOUT', href: '#about' },
    { name: '06 / CONTACT', href: '#contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b ${
        isScrolled
          ? 'bg-[#0e0f12]/95 backdrop-blur-md border-neutral-800 py-3 shadow-2xl'
          : 'bg-[#0e0f12] border-neutral-800/60 py-4 sm:py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <a href="#" className="flex items-center group">
            <TopBuildLogo variant="light" size="md" />
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8 font-mono text-[11px] uppercase tracking-[0.18em] text-neutral-300">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="hover:text-[#f25822] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-[#f25822] hover:after:w-full after:transition-all"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Right Header Controls */}
          <div className="hidden sm:flex items-center gap-4">
            {/* Calgary Phone Badge */}
            <a
              href={`tel:${COMPANY_INFO.phone.replace(/[^0-9]/g, '')}`}
              className="hidden xl:flex items-center gap-2 font-mono text-xs text-neutral-300 hover:text-white transition-colors bg-[#15171c] border border-neutral-800 px-3 py-2"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <MapPin className="w-3 h-3 text-[#f25822]" />
              <span className="text-neutral-400">CALGARY, AB</span>
              <span className="text-neutral-600">|</span>
              <Phone className="w-3 h-3 text-[#f25822]" />
              <span className="font-semibold text-white">{COMPANY_INFO.phone}</span>
            </a>

            {/* CTA Button */}
            <button
              onClick={onOpenTenderModal}
              className="bg-[#f25822] hover:bg-[#d94816] text-white font-mono text-xs font-bold uppercase tracking-widest px-5 py-2.5 transition-all flex items-center gap-2 group border border-[#f25822]"
            >
              <span>REQUEST TENDER</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex sm:hidden items-center gap-3">
            <button
              onClick={onOpenTenderModal}
              className="bg-[#f25822] text-white font-mono text-[10px] font-bold uppercase tracking-wider px-3 py-1.5"
            >
              TENDER
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-neutral-300 hover:text-white bg-[#15171c] border border-neutral-800"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-[#f25822]" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden bg-[#0e0f12] border-b border-neutral-800 px-4 pt-4 pb-6 space-y-4 font-mono text-xs uppercase tracking-widest animate-fadeIn">
          <div className="space-y-3 pt-2">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-neutral-300 hover:text-[#f25822] py-2 border-b border-neutral-800/50"
              >
                {link.name}
              </a>
            ))}
          </div>

          <div className="pt-2 space-y-3">
            <div className="text-neutral-400 text-[10px]">CALGARY HEAD OFFICE</div>
            <a
              href={`tel:${COMPANY_INFO.phone.replace(/[^0-9]/g, '')}`}
              className="flex items-center gap-2 text-white font-bold text-sm bg-[#15171c] p-3 border border-neutral-800"
            >
              <Phone className="w-4 h-4 text-[#f25822]" />
              <span>{COMPANY_INFO.phone}</span>
            </a>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenTenderModal();
              }}
              className="w-full bg-[#f25822] text-white py-3 text-center font-bold uppercase tracking-widest text-xs"
            >
              START PROJECT TENDER
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
