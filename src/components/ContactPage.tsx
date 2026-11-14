import React, { useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

interface ContactPageProps {
  initialSubject?: string;
}

export const ContactPage: React.FC<ContactPageProps> = ({ initialSubject = '' }) => {
  const { content } = useSiteContent();
  const company = content.company;
  const contactCopy = content.contactCopy || {
    pageEyebrow: 'Commercial Estimating & Inquiries',
    pageTitle: 'Get in Touch with Our Team',
    pageSubtitle: 'Reach out to our commercial estimating and construction team serving Calgary, the Greater Calgary Area, and Edmonton. We respond promptly with transparent, actionable insights.',
    officeCardTitle: 'Calgary Office & Estimating',
    officeCardDescription: 'Whether you are planning a tenant improvement, commercial renovation, or submitting an RFP, our team is ready to assist.',
    badgeTitle: 'Fully Licensed, Insured & Bonded',
    badgeSubtitle: 'WCB Alberta Active Standing • $5,000,000 Commercial General Liability',
    formTitle: 'Send a Commercial Inquiry',
    formSubtitle: 'Fill out the project details below and our team will contact you directly.',
    formNameLabel: 'Full Name',
    formNamePlaceholder: 'Your Name',
    formCompanyLabel: 'Company / Organization',
    formCompanyPlaceholder: 'Company Name (Optional)',
    formEmailLabel: 'Email Address',
    formEmailPlaceholder: 'you@company.com',
    formPhoneLabel: 'Phone Number',
    formPhonePlaceholder: '(403) 000-0000',
    formProjectTypeLabel: 'Project Type / Sector',
    formSqFtLabel: 'Estimated Size (Sq. Ft.)',
    formSqFtPlaceholder: 'e.g. 5,000 sq ft',
    formMessageLabel: 'Project Details / Message',
    formMessagePlaceholder: 'Tell us about your project timeline, location in Calgary, and any architectural drawings available...',
    formSubmitButtonText: 'Submit Commercial Inquiry',
    successTitle: 'Inquiry Received',
    successMessage: 'Thank you for reaching out to TOPBUILD. Our commercial estimating team will review your project details and get back to you within 1 business day.',
    successResetButtonText: 'Send another inquiry'
  };

  const projectTypes = (contactCopy.projectTypes && contactCopy.projectTypes.length > 0)
    ? contactCopy.projectTypes
    : [
        'Tenant Improvements',
        'Commercial Renovations',
        'Office',
        'Retail',
        'Restaurant & Hospitality',
        'Medical, Dental & Wellness',
        'Industrial & Warehouse',
        'Other Commercial Project'
      ];

  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    projectType: initialSubject || projectTypes[0] || 'Tenant Improvements',
    sqFt: '',
    message: initialSubject ? `Inquiry regarding ${initialSubject}: ` : '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string>('');
  const [emailStatusInfo, setEmailStatusInfo] = useState<{ adminNotified: boolean; customerConfirmation: boolean } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');

    try {
      const res = await fetch('/api/inquiries/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          customTemplates: content.emailTemplates
        })
      });

      const rawText = await res.text();
      let data: any = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        data = null;
      }

      if (!res.ok) {
        throw new Error(
          data?.error ||
          data?.message ||
          (res.status === 404 || res.status === 405
            ? '이메일 발송 서버(API)가 아직 연결되지 않았습니다. 배포 설정(/api)을 확인하거나 잠시 후 다시 시도해주세요.'
            : `문의 전송 중 서버 오류가 발생했습니다 (HTTP ${res.status}).`)
        );
      }

      if (!data) {
        throw new Error('서버로부터 올바른 응답을 받지 못했습니다. 잠시 후 다시 시도해주세요.');
      }

      if (data.emailDelivery && !data.emailDelivery.adminNotified && data.emailDelivery.adminReason) {
        throw new Error(`이메일 발송 실패: ${data.emailDelivery.adminReason}`);
      }

      if (data.emailDelivery) {
        setEmailStatusInfo(data.emailDelivery);
      }
      setSubmitted(true);
    } catch (err: any) {
      console.error('Contact submission error:', err);
      setSubmitError(err.message || 'Unable to submit inquiry. Please call us directly at (403) 907-6799.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#FBFBFB] pt-24 text-[#111111]">
      {/* 1. CLEAN HIGH-CONTRAST HEADER */}
      <section className="w-full bg-white border-b border-neutral-200 py-10 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-neutral-100 rounded-sm">
              <span className="w-2 h-2 rounded-full bg-[#F26B21]" />
              <span className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                {contactCopy.pageEyebrow || 'Commercial Estimating & Inquiries'}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#111111] tracking-tight leading-tight">
              {contactCopy.pageTitle || 'Get in Touch with Our Team'}
            </h1>
            <p className="text-base sm:text-lg text-neutral-600 leading-relaxed">
              {contactCopy.pageSubtitle || 'Reach out to our commercial estimating and construction team serving Calgary, the Greater Calgary Area, and Edmonton. We respond promptly with transparent, actionable insights.'}
            </p>
          </div>
        </div>
      </section>

      {/* 2. MAIN 2-COLUMN CONTACT & FORM SECTION */}
      <section className="py-10 lg:py-14 bg-[#FBFBFB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* LEFT COLUMN: DIRECT CONTACT INFORMATION (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-neutral-200 rounded-sm p-6 sm:p-8 space-y-7 shadow-xs">
                <div className="border-b border-neutral-100 pb-5">
                  <h2 className="text-xl sm:text-2xl font-bold text-[#111111]">
                    {contactCopy.officeCardTitle || 'Calgary Office & Estimating'}
                  </h2>
                  <p className="text-sm text-neutral-600 mt-2 leading-relaxed">
                    {contactCopy.officeCardDescription || 'Whether you are planning a tenant improvement, commercial renovation, or submitting an RFP, our team is ready to assist.'}
                  </p>
                </div>

                {/* Direct Contact List with Generous Spacing and High Contrast */}
                <div className="space-y-6 sm:space-y-7">
                  {/* Phone */}
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-sm bg-orange-50 border border-orange-100 flex items-center justify-center text-[#F26B21] shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <a 
                        href={`tel:${company.phone}`} 
                        className="text-base sm:text-lg font-bold text-[#111111] hover:text-[#F26B21] transition-colors block"
                      >
                        {company.phone}
                      </a>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-sm bg-orange-50 border border-orange-100 flex items-center justify-center text-[#F26B21] shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <a 
                        href={`mailto:${company.email}`} 
                        className="text-base sm:text-lg font-bold text-[#111111] hover:text-[#F26B21] transition-colors block break-all"
                      >
                        {company.email}
                      </a>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-sm bg-orange-50 border border-orange-100 flex items-center justify-center text-[#F26B21] shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-base sm:text-lg font-bold text-[#111111] block">
                        {company.address}
                      </span>
                    </div>
                  </div>

                  {/* Business Hours */}
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-sm bg-orange-50 border border-orange-100 flex items-center justify-center text-[#F26B21] shrink-0 mt-0.5">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-sm sm:text-base font-bold text-neutral-900">
                        {company.hours.weekday}
                      </div>
                      <div className="text-xs text-neutral-500">
                        {company.hours.saturday} • {company.hours.sunday}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Safety & Compliance Badge */}
              <div className="bg-white border border-neutral-200 rounded-sm p-5 sm:p-6 flex items-center gap-4 shadow-xs">
                <div className="w-11 h-11 rounded-sm bg-neutral-100 flex items-center justify-center text-emerald-600 shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#111111]">
                    {contactCopy.badgeTitle || 'Fully Licensed, Insured & Bonded'}
                  </h4>
                  <p className="text-xs text-neutral-600 mt-1">
                    {contactCopy.badgeSubtitle || 'WCB Alberta Active Standing • $5,000,000 Commercial General Liability'}
                  </p>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: HIGH-READABILITY INQUIRY FORM (7 cols) */}
            <div className="lg:col-span-7">
              <div className="bg-white border border-neutral-200 rounded-sm p-6 sm:p-8 shadow-xs">
                {submitted ? (
                  <div className="py-12 text-center space-y-4">
                    <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold text-[#111111]">{contactCopy.successTitle || 'Inquiry Received'}</h3>
                      <p className="text-base text-neutral-600 max-w-md mx-auto leading-relaxed">
                        {contactCopy.successMessage || `Thank you for reaching out to ${company.name}. Our commercial estimating team will review your project details and get back to you within 1 business day.`}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({
                          name: '',
                          company: '',
                          email: '',
                          phone: '',
                          projectType: 'Tenant Improvements',
                          sqFt: '',
                          message: '',
                        });
                      }}
                      className="inline-flex items-center gap-2 text-sm font-bold text-[#F26B21] hover:underline cursor-pointer pt-3"
                    >
                      <span>{contactCopy.successResetButtonText || 'Send another inquiry'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="border-b border-neutral-100 pb-4">
                      <h2 className="text-xl sm:text-2xl font-bold text-[#111111]">
                        {contactCopy.formTitle || 'Send a Commercial Inquiry'}
                      </h2>
                      <p className="text-sm text-neutral-600 mt-1">
                        {contactCopy.formSubtitle || 'Fill out the project details below and our team will contact you directly.'}
                      </p>
                    </div>

                    {submitError && (
                      <div className="p-3.5 bg-red-50 border border-red-200 rounded-sm text-xs text-red-700 flex items-start gap-2">
                        <span className="font-bold shrink-0">⚠️ Error:</span>
                        <span>{submitError}</span>
                      </div>
                    )}

                    {/* Row 1: Name & Company */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-neutral-900 block">
                          {contactCopy.formNameLabel || 'Full Name'} <span className="text-[#F26B21]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder={contactCopy.formNamePlaceholder || 'Your Name'}
                          className="w-full text-base bg-neutral-50 border border-neutral-300 rounded-sm px-4 py-3 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#111111] transition-colors"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-neutral-900 block">
                          {contactCopy.formCompanyLabel || 'Company / Organization'}
                        </label>
                        <input
                          type="text"
                          value={formData.company}
                          onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                          placeholder={contactCopy.formCompanyPlaceholder || 'Company Name (Optional)'}
                          className="w-full text-base bg-neutral-50 border border-neutral-300 rounded-sm px-4 py-3 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#111111] transition-colors"
                        />
                      </div>
                    </div>

                    {/* Row 2: Email & Phone */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-neutral-900 block">
                          {contactCopy.formEmailLabel || 'Email Address'} <span className="text-[#F26B21]">*</span>
                        </label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder={contactCopy.formEmailPlaceholder || 'you@company.com'}
                          className="w-full text-base bg-neutral-50 border border-neutral-300 rounded-sm px-4 py-3 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#111111] transition-colors"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-neutral-900 block">
                          {contactCopy.formPhoneLabel || 'Phone Number'} <span className="text-[#F26B21]">*</span>
                        </label>
                        <input
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder={contactCopy.formPhonePlaceholder || '(403) 000-0000'}
                          className="w-full text-base bg-neutral-50 border border-neutral-300 rounded-sm px-4 py-3 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#111111] transition-colors"
                        />
                      </div>
                    </div>

                    {/* Row 3: Sector & Estimated Sq Ft */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-neutral-900 block">
                          {contactCopy.formProjectTypeLabel || 'Project Type / Sector'}
                        </label>
                        <select
                          value={formData.projectType}
                          onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                          className="w-full text-base bg-neutral-50 border border-neutral-300 rounded-sm px-4 py-3 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#111111] transition-colors cursor-pointer font-medium"
                        >
                          {projectTypes.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-sm font-bold text-neutral-900 block">
                          {contactCopy.formSqFtLabel || 'Estimated Size (Sq. Ft.)'}
                        </label>
                        <input
                          type="text"
                          value={formData.sqFt}
                          onChange={(e) => setFormData({ ...formData, sqFt: e.target.value })}
                          placeholder={contactCopy.formSqFtPlaceholder || 'e.g. 5,000 sq ft'}
                          className="w-full text-base bg-neutral-50 border border-neutral-300 rounded-sm px-4 py-3 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#111111] transition-colors"
                        />
                      </div>
                    </div>

                    {/* Row 4: Message */}
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-neutral-900 block">
                        {contactCopy.formMessageLabel || 'Project Details / Message'} <span className="text-[#F26B21]">*</span>
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder={contactCopy.formMessagePlaceholder || 'Tell us about your project timeline, location in Calgary, and any architectural drawings available...'}
                        className="w-full text-base bg-neutral-50 border border-neutral-300 rounded-sm px-4 py-3 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#111111] transition-colors resize-none leading-relaxed"
                      />
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-[#F26B21] hover:bg-[#d95813] text-white text-base font-bold px-8 py-4 rounded-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-lg disabled:opacity-50 mt-2"
                    >
                      {isSubmitting ? (
                        <span>Submitting Inquiry...</span>
                      ) : (
                        <>
                          <span>{contactCopy.formSubmitButtonText || 'Submit Commercial Inquiry'}</span>
                          <Send className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
};
