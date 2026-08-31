import React from 'react';
import { NavPage } from '../types';
import { useSiteContent } from '../context/SiteContentContext';
import { 
  CheckCircle2, 
  ArrowRight, 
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
  Briefcase
} from 'lucide-react';

interface ServicesPageProps {
  onNavigate: (page: NavPage) => void;
  onContactForService?: (serviceTitle: string) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ onNavigate, onContactForService }) => {
  const { content } = useSiteContent();
  const servicesList = content.services;

  const getServiceIcon = (iconName: string) => {
    switch (iconName) {
      case 'HardHat':
        return <HardHat className="w-8 h-8 text-[#F26B21]" />;
      case 'Building2':
        return <Building2 className="w-8 h-8 text-[#F26B21]" />;
      case 'Hammer':
        return <Hammer className="w-8 h-8 text-[#F26B21]" />;
      case 'Wrench':
        return <Wrench className="w-8 h-8 text-[#F26B21]" />;
      case 'Paintbrush':
        return <Paintbrush className="w-8 h-8 text-[#F26B21]" />;
      case 'Ruler':
        return <Ruler className="w-8 h-8 text-[#F26B21]" />;
      case 'ShieldCheck':
        return <ShieldCheck className="w-8 h-8 text-[#F26B21]" />;
      case 'Layers':
        return <Layers className="w-8 h-8 text-[#F26B21]" />;
      case 'Factory':
        return <Factory className="w-8 h-8 text-[#F26B21]" />;
      case 'Store':
        return <Store className="w-8 h-8 text-[#F26B21]" />;
      case 'Briefcase':
        return <Briefcase className="w-8 h-8 text-[#F26B21]" />;
      case 'ClipboardCheck':
      default:
        return <ClipboardCheck className="w-8 h-8 text-[#F26B21]" />;
    }
  };

  return (
    <div className="w-full bg-white pt-24">
      {/* Page Header */}
      <section className="py-10 lg:py-12 bg-[#F5F5F5] border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-2">
            <span className="text-[#F26B21] text-xs font-bold uppercase tracking-wider block">
              {content.homeCopy?.servicesEyebrow || 'Capabilities'}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#111111] leading-tight">
              {content.homeCopy?.servicesTitle || 'Commercial Construction Services'}
            </h1>
            <p className="text-base sm:text-lg text-neutral-600 leading-relaxed pt-1">
              {content.homeCopy?.servicesSubtitle || 'Commercial renovations and tenant improvements delivered with quality workmanship, reliable coordination, and attention to detail.'}
            </p>
          </div>
        </div>
      </section>

      {/* Services List Breakdown */}
      <section className="py-10 lg:py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 lg:space-y-16">
          {servicesList.map((service, index) => {
            const isEven = index % 2 === 1;

            return (
              <div
                key={service.id}
                id={service.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
              >
                {/* Visual Image Column */}
                <div
                  className={`lg:col-span-6 ${
                    isEven ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <div className="relative aspect-[16/11] bg-neutral-100 rounded-sm overflow-hidden shadow-md">
                    <img
                      src={service.image || 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1600&q=85'}
                      alt={service.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        const target = e.currentTarget as HTMLImageElement;
                        if (!target.src.includes('photo-1504307651254-35680f356dfd')) {
                          target.src = 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1600&q=85';
                        }
                      }}
                    />
                    <div className="absolute top-4 left-4 bg-white/95 text-[#111111] text-xs font-semibold px-3 py-1.5 rounded-sm uppercase tracking-wider backdrop-blur-xs shadow-xs">
                      0{index + 1} / Commercial
                    </div>
                  </div>
                </div>

                {/* Content Details Column */}
                <div
                  className={`lg:col-span-6 space-y-4 ${
                    isEven ? 'lg:order-1 lg:pr-6' : 'lg:order-2 lg:pl-6'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-sm bg-neutral-50 border border-neutral-200 flex items-center justify-center shrink-0">
                      {getServiceIcon(service.icon)}
                    </div>
                    <div>
                      <span className="text-[#F26B21] text-xs font-bold uppercase tracking-wider block">
                        Service Division
                      </span>
                      <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-[#111111] tracking-tight">
                        {service.title}
                      </h2>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                    {service.fullDescription}
                  </p>

                  {/* Benefits */}
                  <div className="space-y-2 pt-1">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                      Key Client Benefits
                    </h4>
                    <div className="space-y-2">
                      {service.benefits.map((benefit, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#F26B21] shrink-0 mt-0.5" />
                          <span className="text-xs text-neutral-700 font-medium leading-relaxed">
                            {benefit}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Process Assurance */}
      <section className="py-12 lg:py-14 bg-[#F5F5F5] border-t border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-sm border border-neutral-200 space-y-2">
              <span className="text-xs font-bold text-[#F26B21] uppercase tracking-wider">Phase 01</span>
              <h3 className="text-base font-bold text-[#111111]">Pre-Construction Estimating</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Thorough constructability reviews, municipal permit research, and detailed budget options to validate project viability.
              </p>
            </div>
            <div className="bg-white p-6 rounded-sm border border-neutral-200 space-y-2">
              <span className="text-xs font-bold text-[#F26B21] uppercase tracking-wider">Phase 02</span>
              <h3 className="text-base font-bold text-[#111111]">Active Site Execution</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Full-time dedicated site superintendent, continuous safety compliance, sub-trade coordination, and weekly progress updates.
              </p>
            </div>
            <div className="bg-white p-6 rounded-sm border border-neutral-200 space-y-2">
              <span className="text-xs font-bold text-[#F26B21] uppercase tracking-wider">Phase 03</span>
              <h3 className="text-base font-bold text-[#111111]">Occupancy & Closeout</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Calgary building inspector clearance, zero-defect punch list completion, and organized digital warranty/O&M documentation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-14 bg-[#111111] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
            Ready to mobilize your commercial project?
          </h2>
          <p className="text-sm sm:text-base text-neutral-300 max-w-xl mx-auto">
            Contact our project management team in Calgary to schedule an initial consultation or site walkthrough.
          </p>
          <button
            onClick={() => {
              onNavigate('contact');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="bg-[#F26B21] hover:bg-[#d95a18] text-white text-xs font-semibold px-8 py-4 rounded-sm transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Contact Us Today</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
