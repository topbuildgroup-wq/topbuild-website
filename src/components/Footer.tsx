import React from 'react';
import { NavPage } from '../types';
import { TopBuildLogo } from './TopBuildLogo';
import { useSiteContent } from '../context/SiteContentContext';
import { Instagram, Facebook, Phone, Mail, MapPin, Lock } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: NavPage) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { content } = useSiteContent();
  const company = content.company;

  const handleLinkClick = (page: NavPage) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#111111] text-white border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-8">
          {/* Company Brand Column */}
          <div className="lg:col-span-2 space-y-3">
            <TopBuildLogo variant="light" position="footer" />
            <p className="text-xs text-neutral-400 max-w-sm leading-relaxed">
              Calgary's dedicated commercial general contractor. Delivering precision tenant fit-outs, industrial spaces, and turnkey commercial renovations with full transparency and safety excellence.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {company.social?.instagram && (
                <a
                  href={company.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-8 h-8 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-white hover:border-[#F26B21] transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5" />
                </a>
              )}
              {company.social?.facebook && (
                <a
                  href={company.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-8 h-8 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-white hover:border-[#F26B21] transition-colors"
                >
                  <Facebook className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2.5">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Navigation
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button
                  onClick={() => handleLinkClick('home')}
                  className="text-neutral-300 hover:text-[#F26B21] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleLinkClick('about')}
                  className="text-neutral-300 hover:text-[#F26B21] transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleLinkClick('projects')}
                  className="text-neutral-300 hover:text-[#F26B21] transition-colors cursor-pointer"
                >
                  Projects Portfolio
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleLinkClick('services')}
                  className="text-neutral-300 hover:text-[#F26B21] transition-colors cursor-pointer"
                >
                  Services
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleLinkClick('industries')}
                  className="text-neutral-300 hover:text-[#F26B21] transition-colors cursor-pointer"
                >
                  Industries
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleLinkClick('contact')}
                  className="text-neutral-300 hover:text-[#F26B21] transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Services Column */}
          <div className="space-y-2.5">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Commercial Services
            </h4>
            <ul className="space-y-1.5 text-xs text-neutral-300">
              {content.services.map((srv) => (
                <li key={srv.id}>
                  <button
                    onClick={() => handleLinkClick('services')}
                    className="hover:text-[#F26B21] transition-colors text-left cursor-pointer"
                  >
                    {srv.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details Column */}
          <div className="space-y-2.5">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Headquarters
            </h4>
            <div className="space-y-2 text-xs text-neutral-300">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#F26B21] shrink-0 mt-0.5" />
                <span>{company.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#F26B21] shrink-0" />
                <a href={`tel:${company.phone}`} className="hover:text-white transition-colors">
                  {company.phone}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#F26B21] shrink-0" />
                <a href={`mailto:${company.email}`} className="hover:text-white transition-colors">
                  {company.email}
                </a>
              </div>
              <div className="pt-1 text-[11px] text-neutral-500">
                {company.hours.weekday}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-5 border-t border-neutral-800/80 flex flex-col sm:flex-row items-center justify-between text-[11px] text-neutral-500 gap-3">
          <p>© {new Date().getFullYear()} {company.name}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Calgary Commercial General Contractor</span>
            <span>•</span>
            <button onClick={() => handleLinkClick('contact')} className="hover:text-neutral-300 cursor-pointer">
              Inquire
            </button>
            <span>•</span>
            <button 
              onClick={() => handleLinkClick('admin')} 
              className="inline-flex items-center gap-1 text-neutral-500 hover:text-[#F26B21] transition-colors cursor-pointer"
              title="Admin Dashboard Portal"
            >
              <Lock className="w-3 h-3" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
