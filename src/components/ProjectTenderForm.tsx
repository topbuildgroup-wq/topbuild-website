import React, { useState } from 'react';
import { Send, Upload, CheckCircle2, FileText, MapPin, Phone, Mail, Clock, ShieldCheck, X } from 'lucide-react';
import { COMPANY_INFO } from '../data/mockData';
import { TenderFormData } from '../types';

interface ProjectTenderFormProps {
  initialProjectType?: string;
  initialSqFt?: string;
  initialBudget?: string;
  isOpenAsModal?: boolean;
  onCloseModal?: () => void;
}

export const ProjectTenderForm: React.FC<ProjectTenderFormProps> = ({
  initialProjectType = 'tenant-improvements',
  initialSqFt = '',
  initialBudget = '',
  isOpenAsModal = false,
  onCloseModal,
}) => {
  const [formData, setFormData] = useState<TenderFormData>({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    projectType: initialProjectType,
    siteAddress: '',
    targetStartDate: '',
    estimatedBudget: initialBudget,
    approxSqFt: initialSqFt,
    projectNotes: '',
  });

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
  };

  const resetForm = () => {
    setIsSubmitted(false);
    setUploadedFile(null);
    if (onCloseModal) onCloseModal();
  };

  const FormContent = (
    <div className="bg-white border border-neutral-200 p-6 sm:p-10 relative shadow-sm">
      <div className="mb-8 pb-6 border-b border-neutral-200">
        <div className="font-mono text-xs uppercase tracking-widest text-[#f25822] font-bold mb-2 flex items-center gap-2">
          <Send className="w-3.5 h-3.5" />
          <span>[ INITIATE COMMERCIAL TENDER ]</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold font-display uppercase tracking-tight text-[#111111]">
          Submit Project For Estimate
        </h2>
        <p className="text-xs sm:text-sm text-neutral-600 font-sans mt-2 leading-relaxed">
          Attach architectural drawings or specify project parameters below. Our Calgary pre-construction estimating team will review and provide a formal response within 24 hours.
        </p>
      </div>

      {isSubmitted ? (
        <div className="bg-neutral-50 border border-[#f25822] p-8 text-center space-y-6 my-4 animate-fadeIn">
          <div className="w-16 h-16 bg-[#f25822]/10 border border-[#f25822] rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-[#f25822]" />
          </div>
          <div>
            <h3 className="text-2xl font-bold font-display uppercase text-[#111111] mb-2">
              TENDER SUBMISSION RECEIVED
            </h3>
            <p className="text-xs sm:text-sm text-neutral-700 font-sans max-w-lg mx-auto leading-relaxed">
              Thank you, <strong className="text-[#111111]">{formData.fullName}</strong>. Your project inquiry for <strong className="text-[#f25822]">{formData.companyName || 'your organization'}</strong> has been assigned to our Calgary Pre-Construction Estimating Division.
            </p>
          </div>

          <div className="bg-white p-4 border border-neutral-200 max-w-md mx-auto text-left font-mono text-xs text-neutral-800 space-y-2">
            <div className="flex justify-between">
              <span className="text-neutral-500">REFERENCE ID:</span>
              <span className="text-[#111111] font-bold">TOP-2026-TNDR-{Math.floor(1000 + Math.random() * 9000)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">RESPONSE WINDOW:</span>
              <span className="text-[#f25822] font-bold">WITHIN 24 BUSINESS HOURS</span>
            </div>
            {uploadedFile && (
              <div className="flex justify-between truncate">
                <span className="text-neutral-500">ATTACHED FILE:</span>
                <span className="text-[#111111] truncate max-w-[200px]">{uploadedFile.name}</span>
              </div>
            )}
          </div>

          <button
            onClick={resetForm}
            className="bg-[#111111] hover:bg-[#f25822] text-white font-mono text-xs font-bold uppercase tracking-widest px-8 py-3 transition-colors"
          >
            CLOSE CONFIRMATION
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Row 1: Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-600 font-bold mb-2">
                YOUR FULL NAME *
              </label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="e.g. David Sterling"
                className="w-full bg-neutral-50 border border-neutral-200 px-4 py-3 text-xs font-sans text-neutral-900 focus:outline-none focus:border-[#f25822] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-600 font-bold mb-2">
                COMPANY / ORGANIZATION *
              </label>
              <input
                type="text"
                required
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                placeholder="e.g. Western Realty Holdings"
                className="w-full bg-neutral-50 border border-neutral-200 px-4 py-3 text-xs font-sans text-neutral-900 focus:outline-none focus:border-[#f25822] focus:bg-white"
              />
            </div>
          </div>

          {/* Row 2: Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-600 font-bold mb-2">
                WORK EMAIL *
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="d.sterling@westernrealty.ca"
                className="w-full bg-neutral-50 border border-neutral-200 px-4 py-3 text-xs font-sans text-neutral-900 focus:outline-none focus:border-[#f25822] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-600 font-bold mb-2">
                DIRECT PHONE *
              </label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="(403) 555-0188"
                className="w-full bg-neutral-50 border border-neutral-200 px-4 py-3 text-xs font-sans text-neutral-900 focus:outline-none focus:border-[#f25822] focus:bg-white"
              />
            </div>
          </div>

          {/* Row 3: Sector & Address */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-600 font-bold mb-2">
                COMMERCIAL SCOPE TYPE
              </label>
              <select
                value={formData.projectType}
                onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                className="w-full bg-neutral-50 border border-neutral-200 px-4 py-3 text-xs font-sans text-neutral-900 focus:outline-none focus:border-[#f25822] focus:bg-white"
              >
                <option value="tenant-improvements">Tenant Improvements & Office Fit-Out</option>
                <option value="base-building">Base Building & Core Shell Expansion</option>
                <option value="industrial">Industrial Facility & Warehouse</option>
                <option value="retail">Retail, Dining & Hospitality Build</option>
                <option value="pre-construction">Pre-Construction & Estimating Management</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-600 font-bold mb-2">
                PROJECT SITE ADDRESS / LOCATION
              </label>
              <input
                type="text"
                value={formData.siteAddress}
                onChange={(e) => setFormData({ ...formData, siteAddress: e.target.value })}
                placeholder="e.g. 10th Ave SW, Beltline, Calgary"
                className="w-full bg-neutral-50 border border-neutral-200 px-4 py-3 text-xs font-sans text-neutral-900 focus:outline-none focus:border-[#f25822] focus:bg-white"
              />
            </div>
          </div>

          {/* Row 4: Sq Ft & Budget */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-600 font-bold mb-2">
                APPROXIMATE SIZE (SQ FT)
              </label>
              <input
                type="text"
                value={formData.approxSqFt}
                onChange={(e) => setFormData({ ...formData, approxSqFt: e.target.value })}
                placeholder="e.g. 18,500 SF"
                className="w-full bg-neutral-50 border border-neutral-200 px-4 py-3 text-xs font-sans text-neutral-900 focus:outline-none focus:border-[#f25822] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-600 font-bold mb-2">
                ESTIMATED BUDGET / TARGET RANGE
              </label>
              <input
                type="text"
                value={formData.estimatedBudget}
                onChange={(e) => setFormData({ ...formData, estimatedBudget: e.target.value })}
                placeholder="e.g. $1.5M - $2.5M CAD"
                className="w-full bg-neutral-50 border border-neutral-200 px-4 py-3 text-xs font-sans text-neutral-900 focus:outline-none focus:border-[#f25822] focus:bg-white"
              />
            </div>
          </div>

          {/* Scope Notes */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-neutral-600 font-bold mb-2">
              PROJECT SCOPE NOTES & ARCHITECTURAL OBJECTIVES
            </label>
            <textarea
              rows={3}
              value={formData.projectNotes}
              onChange={(e) => setFormData({ ...formData, projectNotes: e.target.value })}
              placeholder="Describe key requirements (e.g. target completion date, occupied tenant constraints, specific M/E/P needs)..."
              className="w-full bg-neutral-50 border border-neutral-200 p-4 text-xs font-sans text-neutral-900 focus:outline-none focus:border-[#f25822] focus:bg-white"
            ></textarea>
          </div>

          {/* File Upload Dropzone */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-neutral-600 font-bold mb-2">
              ATTACH ARCHITECTURAL DRAWINGS / SPEC SHEET (PDF, DWG, ZIP)
            </label>
            <label className="border-2 border-dashed border-neutral-300 hover:border-[#f25822] bg-neutral-50 p-6 flex flex-col items-center justify-center cursor-pointer transition-colors">
              <Upload className="w-6 h-6 text-[#f25822] mb-2" />
              <span className="text-xs font-mono text-neutral-800 uppercase font-bold">
                {uploadedFile ? uploadedFile.name : 'CLICK TO ATTACH BLUEPRINTS OR DRAWINGS'}
              </span>
              <span className="text-[10px] text-neutral-500 font-sans mt-1">
                Supports PDF, ZIP, CAD drawings up to 50MB
              </span>
              <input type="file" onChange={handleFileChange} className="hidden" />
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-[#111111] hover:bg-[#f25822] text-white font-mono text-xs font-bold uppercase tracking-widest py-4 transition-all flex items-center justify-center gap-2 group"
          >
            <span>TRANSMIT TENDER SPECIFICATIONS</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      )}
    </div>
  );

  if (isOpenAsModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-sm animate-fadeIn overflow-y-auto">
        <div className="relative w-full max-w-3xl my-8">
          <button
            onClick={onCloseModal}
            className="absolute top-4 right-4 z-20 p-2 text-neutral-700 hover:text-[#111111] bg-neutral-100 border border-neutral-300"
          >
            <X className="w-5 h-5" />
          </button>
          {FormContent}
        </div>
      </div>
    );
  }

  return (
    <section id="contact" className="py-24 bg-[#f8f9fa] text-[#111111] border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Calgary Office Info */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-[#f25822] font-bold mb-2">
                [ CALGARY HEADQUARTERS ]
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight font-display text-[#111111]">
                Start A Project Tender
              </h2>
              <p className="text-neutral-600 font-sans text-sm mt-3 leading-relaxed">
                Whether you have completed IFP/IFC architectural packages or require pre-construction budgeting, TOPBUILD is ready to engage.
              </p>
            </div>

            <div className="space-y-4 font-mono text-xs text-neutral-800">
              <div className="bg-white p-4 border border-neutral-200 shadow-sm flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#f25822] shrink-0 mt-0.5" />
                <div>
                  <div className="text-neutral-500 text-[10px] uppercase font-bold">OFFICE LOCATION</div>
                  <div className="text-[#111111] font-bold mt-0.5">{COMPANY_INFO.address}</div>
                </div>
              </div>

              <div className="bg-white p-4 border border-neutral-200 shadow-sm flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#f25822] shrink-0 mt-0.5" />
                <div>
                  <div className="text-neutral-500 text-[10px] uppercase font-bold">DIRECT TENDER LINE</div>
                  <div className="text-[#111111] font-bold mt-0.5">{COMPANY_INFO.phone}</div>
                </div>
              </div>

              <div className="bg-white p-4 border border-neutral-200 shadow-sm flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#f25822] shrink-0 mt-0.5" />
                <div>
                  <div className="text-neutral-500 text-[10px] uppercase font-bold">TENDER & ESTIMATING EMAIL</div>
                  <div className="text-[#f25822] font-bold mt-0.5">{COMPANY_INFO.tenderEmail}</div>
                </div>
              </div>

              <div className="bg-white p-4 border border-neutral-200 shadow-sm flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#f25822] shrink-0 mt-0.5" />
                <div>
                  <div className="text-neutral-500 text-[10px] uppercase font-bold">ESTIMATING HOURS</div>
                  <div className="text-[#111111] font-bold mt-0.5">MONDAY – FRIDAY: 07:00 – 17:00 MST</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Embedded Form */}
          <div className="lg:col-span-7">
            {FormContent}
          </div>
        </div>
      </div>
    </section>
  );
};
