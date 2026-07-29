import React from 'react';
import { TopBuildLogo } from './TopBuildLogo';
import { COMPANY_INFO } from '../data/mockData';
import { MapPin, Phone, Mail, ShieldCheck, ArrowUpRight } from 'lucide-react';

interface FooterProps {
  onNavigateTab: (tab: string) => void;
  onOpenTenderModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateTab, onOpenTenderModal }) => {
  return (
    <footer className="bg-[#111111] text-white border-t border-neutral-800 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 mb-16">
          {/* Column 1: Logo & Address */}
          <div className="lg:col-span-5 space-y-6">
            <button onClick={() => onNavigateTab('home')} className="inline-block focus:outline-none">
              <TopBuildLogo variant="light" size="lg" />
            </button>
            <p className="text-xs text-neutral-400 max-w-md font-sans leading-relaxed">
              TOPBUILD Construction is a premier commercial general contractor based in Calgary, Alberta. Specializing in high-performance base building, corporate tenant improvements, industrial facilities, and pre-construction management.
            </p>

            <div className="space-y-2 font-mono text-xs text-neutral-300">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#f25822]" />
                <span>{COMPANY_INFO.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#f25822]" />
                <span>{COMPANY_INFO.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#f25822]" />
                <span>{COMPANY_INFO.tenderEmail}</span>
              </div>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div className="lg:col-span-2 space-y-4 font-mono text-xs uppercase tracking-widest">
            <div className="text-[#f25822] font-bold">[ BOARDS / PAGES ]</div>
            <ul className="space-y-2.5 text-neutral-400">
              <li><button onClick={() => onNavigateTab('home')} className="hover:text-white transition-colors">01 / Home</button></li>
              <li><button onClick={() => onNavigateTab('projects')} className="hover:text-white transition-colors">02 / Projects Board</button></li>
              <li><button onClick={() => onNavigateTab('services')} className="hover:text-white transition-colors">03 / Services Board</button></li>
              <li><button onClick={() => onNavigateTab('about')} className="hover:text-white transition-colors">04 / About Board</button></li>
              <li><button onClick={() => onNavigateTab('clients')} className="hover:text-white transition-colors">05 / Clients Board</button></li>
            </ul>
          </div>

          {/* Column 3: Commercial Sectors */}
          <div className="lg:col-span-3 space-y-4 font-mono text-xs uppercase tracking-widest">
            <div className="text-[#f25822] font-bold">[ COMMERCIAL DIVISIONS ]</div>
            <ul className="space-y-2.5 text-neutral-400">
              <li><button onClick={() => onNavigateTab('services')} className="hover:text-white transition-colors">Tenant Improvements</button></li>
              <li><button onClick={() => onNavigateTab('services')} className="hover:text-white transition-colors">Base Building & Shell</button></li>
              <li><button onClick={() => onNavigateTab('services')} className="hover:text-white transition-colors">Industrial & Logistics</button></li>
              <li><button onClick={() => onNavigateTab('services')} className="hover:text-white transition-colors">Retail & Hospitality</button></li>
              <li><button onClick={() => onNavigateTab('services')} className="hover:text-white transition-colors">Pre-Construction</button></li>
            </ul>
          </div>

          {/* Column 4: Sub-Trade Portal */}
          <div className="lg:col-span-2 space-y-4 font-mono text-xs uppercase tracking-widest">
            <div className="text-[#f25822] font-bold">[ SUB-TRADES ]</div>
            <p className="text-[11px] text-neutral-400 normal-case leading-snug">
              Qualified Calgary sub-contractors interested in joining TOPBUILD tender lists:
            </p>
            <button
              onClick={onOpenTenderModal}
              className="inline-flex items-center gap-1.5 text-xs text-white bg-neutral-900 hover:bg-[#f25822] p-2.5 border border-neutral-800 transition-colors w-full justify-between"
            >
              <span>SUB-TRADE PORTAL</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#f25822] hover:text-white" />
            </button>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-neutral-500 uppercase tracking-wider">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#f25822]" />
            <span>ALBERTA COR SAFETY CERTIFIED | {COMPANY_INFO.corNumber}</span>
          </div>

          <div>
            © 2026 TOPBUILD CONSTRUCTION GROUP. ALL RIGHTS RESERVED. CALGARY, AB.
          </div>
        </div>
      </div>
    </footer>
  );
};
