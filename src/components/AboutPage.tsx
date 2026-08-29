import React from 'react';
import { NavPage } from '../types';
import { useSiteContent } from '../context/SiteContentContext';
import { Target, Award, ArrowRight, UserCheck, Briefcase, Phone, Mail } from 'lucide-react';

interface AboutPageProps {
  onNavigate: (page: NavPage) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const { content } = useSiteContent();
  const company = content.company;
  const about = content.aboutCopy;

  return (
    <div className="w-full bg-white pt-24">
      {/* Page Header */}
      <section className="py-10 lg:py-12 bg-[#F5F5F5] border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-2">
            <span className="text-[#F26B21] text-xs font-bold uppercase tracking-wider block">
              About Our Company
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#111111] leading-tight">
              {about.pageTitle}
            </h1>
            <p className="text-base sm:text-lg text-neutral-600 leading-relaxed pt-1">
              {about.pageSubtitle}
            </p>
          </div>
        </div>
      </section>

      {/* 1. OWNER & PRINCIPAL LEADERSHIP */}
      <section className="py-10 lg:py-14 bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/5] sm:aspect-[1/1] lg:aspect-[4/5] bg-neutral-100 rounded-sm overflow-hidden border border-neutral-200 shadow-xs">
                <img
                  src={about.leaderImage}
                  alt={`${company.name} Principal Leadership`}
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 text-white">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#F26B21] block">
                    {about.leaderTitle}
                  </span>
                  <h3 className="text-lg font-bold text-white mt-0.5">{about.leaderName}</h3>
                  <p className="text-xs text-neutral-300 mt-0.5">{about.leaderSubtext}</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F26B21]"></span>
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                  Leadership Message
                </span>
              </div>
              
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
                {about.leaderQuote}
              </h2>

              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                {about.leaderBio1}
              </p>

              <p className="text-sm text-neutral-600 leading-relaxed">
                {about.leaderBio2}
              </p>

              {/* Quick Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="flex items-start gap-3 p-3.5 bg-neutral-50 rounded-sm border border-neutral-200">
                  <UserCheck className="w-5 h-5 text-[#F26B21] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-[#111111]">Hands-On Project Owner</h4>
                    <p className="text-[11px] text-neutral-500 mt-0.5">Direct point of contact for owners & tenants</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 bg-neutral-50 rounded-sm border border-neutral-200">
                  <Briefcase className="w-5 h-5 text-[#F26B21] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-[#111111]">Local Alberta Experience</h4>
                    <p className="text-[11px] text-neutral-500 mt-0.5">Calgary, Greater Area & Edmonton markets</p>
                  </div>
                </div>
              </div>

              {/* Direct Reach */}
              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-neutral-700">
                <a href={`tel:${company.phone}`} className="inline-flex items-center gap-2 hover:text-[#F26B21] transition-colors">
                  <Phone className="w-4 h-4 text-[#F26B21]" />
                  <span>Direct: {company.phone}</span>
                </a>
                <span className="text-neutral-300">•</span>
                <a href={`mailto:${company.email}`} className="inline-flex items-center gap-2 hover:text-[#F26B21] transition-colors">
                  <Mail className="w-4 h-4 text-[#F26B21]" />
                  <span>{company.email}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHO WE ARE */}
      <section className="py-10 lg:py-14 bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="text-[#F26B21] text-xs font-bold uppercase tracking-wider block">
                02 / Who We Are
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
                {about.whoWeAreTitle}
              </h2>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                {about.whoWeAreText1}
              </p>
              <p className="text-sm text-neutral-600 leading-relaxed">
                {about.whoWeAreText2}
              </p>
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-neutral-100">
                <div className="p-3.5 bg-neutral-50 rounded-sm border border-neutral-200">
                  <span className="text-xl font-extrabold text-[#111111]">100%</span>
                  <span className="text-xs text-neutral-500 block mt-0.5 font-medium">Commercial & Industrial Focus</span>
                </div>
                <div className="p-3.5 bg-neutral-50 rounded-sm border border-neutral-200">
                  <span className="text-xl font-extrabold text-[#F26B21]">Alberta Wide</span>
                  <span className="text-xs text-neutral-500 block mt-0.5 font-medium">Calgary, Surrounding & Edmonton</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] bg-neutral-100 rounded-sm overflow-hidden shadow-xs border border-neutral-200">
                <img
                  src={about.whoWeAreImage}
                  alt={`${company.name} Commercial Team Onsite`}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MISSION */}
      <section className="py-10 lg:py-14 bg-[#F5F5F5] border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="relative aspect-[4/3] bg-neutral-200 rounded-sm overflow-hidden shadow-xs border border-neutral-200">
                <img
                  src={about.missionImage}
                  alt="Commercial Interior Craftsmanship"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 lg:pl-6 order-1 lg:order-2 space-y-4">
              <span className="text-[#F26B21] text-xs font-bold uppercase tracking-wider block">
                03 / Our Mission
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
                {about.missionTitle}
              </h2>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                {about.missionText}
              </p>
              
              <div className="space-y-3 pt-1">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-white border border-neutral-200 flex items-center justify-center shrink-0 mt-0.5">
                    <Target className="w-3.5 h-3.5 text-[#F26B21]" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#111111]">Predictable Budgets & Schedules</h4>
                    <p className="text-xs text-neutral-600 mt-0.5 leading-relaxed">
                      We operate with honest, thorough pre-construction estimates that eliminate hidden surprise change orders.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-white border border-neutral-200 flex items-center justify-center shrink-0 mt-0.5">
                    <Award className="w-3.5 h-3.5 text-[#F26B21]" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#111111]">Red Seal Craftsmanship</h4>
                    <p className="text-xs text-neutral-600 mt-0.5 leading-relaxed">
                      Every trade partner we deploy is thoroughly vetted, licensed, insured, and held to high architectural finish tolerances.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. WHY TOPBUILD */}
      <section className="py-12 lg:py-16 bg-[#111111] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8">
            <span className="text-[#F26B21] text-xs font-bold uppercase tracking-wider block mb-1">
              04 / The Difference
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
              Why {company.name}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 mt-2 leading-relaxed">
              Why leading Alberta business owners, property managers, and tenants choose us for their commercial spaces.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {about.whyPillars.map((pillar) => (
              <div key={pillar.number} className="space-y-2 p-5 bg-neutral-900/90 border border-neutral-800 rounded-sm">
                <span className="text-[#F26B21] font-mono text-xs font-bold">{pillar.number}</span>
                <h3 className="text-base font-bold text-white">{pillar.title}</h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white">Let's discuss your next commercial project</h3>
              <p className="text-xs text-neutral-400 mt-0.5">Our team is ready to review your floor plans and specifications.</p>
            </div>
            <button
              onClick={() => {
                onNavigate('contact');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="bg-[#F26B21] hover:bg-[#d95a18] text-white text-xs font-semibold px-6 py-3.5 rounded-sm transition-colors flex items-center gap-2 cursor-pointer shrink-0"
            >
              <span>Get In Touch</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
