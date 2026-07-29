import React from 'react';
import { CLIENT_TESTIMONIALS } from '../data/mockData';
import { Building2, Quote, ArrowUpRight, Handshake } from 'lucide-react';

interface ClientsPageProps {
  onOpenTenderModal: () => void;
}

export const ClientsPage: React.FC<ClientsPageProps> = ({ onOpenTenderModal }) => {
  const CLIENT_ROSTER = [
    { name: 'Western Prairie REIT', sector: 'Commercial Office & Industrial' },
    { name: 'Apex Cloud Systems', sector: 'Technology & Corporate Suites' },
    { name: 'Beltline Urban Developments', sector: 'Mixed-Use Retail & Corporate' },
    { name: 'Foothills Industrial Logistics', sector: 'Warehousing & Cold Storage' },
    { name: 'Calgary Commercial Properties', sector: 'Asset Management & Shells' },
    { name: 'Prairie Hospitality Group', sector: 'Dining & Retail Storefronts' },
  ];

  return (
    <div className="pt-24 pb-20 bg-[#f8f9fa] min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-neutral-200 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-[#f25822] font-mono text-xs uppercase tracking-widest font-bold mb-2">
            [ CLIENTS / PARTNERS ]
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#111111] tracking-tight font-display">
            Trusted Commercial Partners
          </h1>
          <p className="mt-3 text-neutral-600 max-w-3xl text-base leading-relaxed">
            TOPBUILD works alongside Calgary’s leading commercial real estate developers, REITs, institutional property managers, asset directors, and corporate tenants.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* Client Roster Grid */}
        <div>
          <div className="flex items-center justify-between mb-8 border-b border-neutral-200 pb-4">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-[#f25822] font-bold">
                01 / LANDLORDS & INSTITUTIONAL CLIENTS
              </div>
              <h2 className="text-2xl font-bold text-[#111111] font-display mt-1">
                Commercial Real Estate Roster
              </h2>
            </div>
            <div className="hidden sm:block text-xs font-mono text-neutral-500">
              Calgary & Southern Alberta Footprint
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {CLIENT_ROSTER.map((client, idx) => (
              <div
                key={idx}
                className="bg-white border border-neutral-200 p-6 flex flex-col items-center justify-center text-center group hover:border-[#111111] transition-all duration-300 shadow-sm"
              >
                <Building2 className="w-8 h-8 text-neutral-400 group-hover:text-[#f25822] transition-colors mb-3" />
                <div className="font-bold text-xs text-[#111111] font-display">{client.name}</div>
                <div className="text-[10px] font-mono text-neutral-500 mt-1">{client.sector}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Client Testimonials Section */}
        <div>
          <div className="mb-8 border-b border-neutral-200 pb-4">
            <div className="text-xs font-mono uppercase tracking-widest text-[#f25822] font-bold">
              02 / TESTIMONIALS & REFERENCES
            </div>
            <h2 className="text-2xl font-bold text-[#111111] font-display mt-1">
              What Property Managers & Corporate Clients Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {CLIENT_TESTIMONIALS.map((item, idx) => (
              <div
                key={idx}
                className="bg-white border border-neutral-200 p-8 shadow-sm flex flex-col justify-between relative group hover:border-[#111111] transition-all"
              >
                <div>
                  <Quote className="w-8 h-8 text-[#f25822]/30 mb-4" />
                  <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed italic mb-6">
                    "{item.quote}"
                  </p>
                </div>

                <div className="border-t border-neutral-100 pt-4 font-mono text-xs">
                  <div className="font-bold text-[#111111]">{item.author}</div>
                  <div className="text-neutral-500 text-[11px]">{item.role}</div>
                  <div className="text-[#f25822] font-bold text-[10px] mt-1">{item.company}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sub-Trade & Partner Portal Callout */}
        <div className="bg-white border border-neutral-200 p-8 sm:p-10 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 space-y-3">
            <div className="text-xs font-mono uppercase tracking-widest text-[#f25822] font-bold flex items-center gap-2">
              <Handshake className="w-4 h-4" />
              03 / CALGARY SUB-TRADE PARTNER NETWORK
            </div>
            <h3 className="text-2xl font-bold text-[#111111] font-display">
              Interested in Sub-Trade Tendering for TOPBUILD?
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              We are always looking for qualified, safety-certified sub-contractors in electrical, mechanical, HVAC, structural steel, drywall, glazing, and interior millwork to join our active Calgary tender list.
            </p>
          </div>

          <div className="md:col-span-4 flex justify-start md:justify-end">
            <button
              onClick={onOpenTenderModal}
              className="bg-[#111111] hover:bg-[#f25822] text-white px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              <span>REGISTER SUB-TRADE PORTAL</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Direct RFP Banner */}
        <div className="bg-[#111111] text-white p-8 sm:p-12 text-center space-y-4">
          <div className="text-[#f25822] font-mono text-xs uppercase tracking-widest font-bold">
            [ PROPERTY MANAGEMENT & ASSET DIRECTORS ]
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold font-display">
            Have an Upcoming Commercial RFP or Tender?
          </h2>
          <p className="text-xs text-neutral-400 max-w-2xl mx-auto font-sans leading-relaxed">
            Send architectural drawings or budget requests directly to our Calgary estimating team for immediate turn-around.
          </p>
          <div className="pt-2">
            <button
              onClick={onOpenTenderModal}
              className="bg-[#f25822] hover:bg-[#d94816] text-white px-8 py-4 font-mono text-xs font-bold uppercase tracking-widest transition-all inline-flex items-center gap-2"
            >
              <span>SUBMIT COMMERCIAL TENDER</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
