import React, { useState, useEffect } from 'react';
import { Phone, Menu, X, ArrowUpRight, MapPin, ChevronDown } from 'lucide-react';
import { TopBuildLogo } from './TopBuildLogo';
import { COMPANY_INFO } from '../data/mockData';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenTenderModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenTenderModal,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'projects', label: 'Projects' },
    { id: 'services', label: 'Services' },
    { id: 'about', label: 'About' },
    { id: 'clients', label: 'Clients' },
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md border-neutral-200 py-3.5 shadow-sm'
          : 'bg-white border-neutral-200/80 py-4 sm:py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center text-left group focus:outline-none"
          >
            <TopBuildLogo variant="dark" size="md" />
          </button>

          {/* Desktop Navigation - Benchmark Minimalist Style */}
          <nav className="hidden md:flex items-center gap-8 font-sans text-sm font-medium text-neutral-800">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`transition-colors py-1 relative font-medium ${
                    isActive
                      ? 'text-[#f25822] font-semibold'
                      : 'text-neutral-700 hover:text-[#f25822]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#f25822] transition-all" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Header Controls */}
          <div className="hidden sm:flex items-center gap-5">
            <a
              href={`tel:${COMPANY_INFO.phone.replace(/[^0-9]/g, '')}`}
              className="hidden xl:flex items-center gap-2 text-xs font-mono text-neutral-600 hover:text-[#111111] transition-colors bg-neutral-100 border border-neutral-200 px-3 py-2"
            >
              <Phone className="w-3.5 h-3.5 text-[#f25822]" />
              <span className="font-semibold text-neutral-900">{COMPANY_INFO.phone}</span>
            </a>

            {/* Request Tender Button */}
            <button
              onClick={onOpenTenderModal}
              className="bg-[#111111] hover:bg-[#f25822] text-white font-sans text-xs font-semibold tracking-wider uppercase px-5 py-2.5 transition-all flex items-center gap-2 shadow-sm"
            >
              <span>CONTACT / TENDER</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile Navigation Trigger */}
          <div className="flex sm:hidden items-center gap-3">
            <button
              onClick={onOpenTenderModal}
              className="bg-[#f25822] text-white font-sans text-[11px] font-bold uppercase px-3 py-1.5"
            >
              TENDER
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-neutral-800 hover:text-[#f25822] bg-neutral-100 border border-neutral-200"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden bg-white border-b border-neutral-200 px-6 pt-4 pb-6 space-y-3 font-sans text-sm animate-fadeIn">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`block w-full text-left py-2 border-b border-neutral-100 ${
                activeTab === item.id ? 'text-[#f25822] font-bold' : 'text-neutral-800'
              }`}
            >
              {item.label}
            </button>
          ))}

          <div className="pt-4 space-y-3">
            <a
              href={`tel:${COMPANY_INFO.phone.replace(/[^0-9]/g, '')}`}
              className="flex items-center justify-center gap-2 text-neutral-900 font-bold text-sm bg-neutral-100 p-3 border border-neutral-200"
            >
              <Phone className="w-4 h-4 text-[#f25822]" />
              <span>{COMPANY_INFO.phone}</span>
            </a>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenTenderModal();
              }}
              className="w-full bg-[#f25822] text-white py-3 text-center font-bold uppercase tracking-wider text-xs"
            >
              REQUEST TENDER ESTIMATE
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

