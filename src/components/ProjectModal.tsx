import React, { useState } from 'react';
import { Project } from '../types';
import { X, MapPin, CheckCircle2, ArrowRight } from 'lucide-react';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
  onContactForSimilar: (projectTitle: string) => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose, onContactForSimilar }) => {
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);

  if (!project) return null;

  const fallbackImage = 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=85';
  const allImages = [project.heroImage, ...(project.gallery || [])]
    .map((img) => (img ? String(img).trim() : ''))
    .filter((img, idx, arr): img is string => img.length > 0 && arr.indexOf(img) === idx);

  const activeImage = allImages[activeImageIndex] || allImages[0] || fallbackImage;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white max-w-4xl w-full max-h-[92vh] overflow-y-auto rounded-sm shadow-2xl relative border border-neutral-200 animate-fadeIn my-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Gallery Stage */}
        <div className="relative bg-neutral-900 h-72 sm:h-96 md:h-[420px] overflow-hidden">
          <img
            src={activeImage}
            alt={project.title}
            className="w-full h-full object-cover transition-opacity duration-300"
          />
          <div className="absolute top-4 left-4 bg-white text-[#111111] text-xs font-semibold px-3 py-1.5 rounded-sm uppercase tracking-wider">
            {project.category}
          </div>
        </div>

        {/* Gallery Thumbnails (if multiple) */}
        {allImages.length > 1 && (
          <div className="flex gap-2 p-4 bg-neutral-50 border-b border-neutral-200 overflow-x-auto">
            {allImages.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`relative w-20 h-14 rounded-sm overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                  activeImageIndex === idx ? 'border-[#F26B21] opacity-100 scale-105' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Details Section */}
        <div className="p-6 sm:p-10 space-y-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-neutral-500">
              <MapPin className="w-3.5 h-3.5 text-[#F26B21]" />
              <span>{project.location}</span>
              {project.sqFt && (
                <>
                  <span>•</span>
                  <span>{project.sqFt}</span>
                </>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight">
              {project.title}
            </h2>
          </div>

          {/* Project Description */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Project Overview
            </h4>
            <p className="text-base text-neutral-700 leading-relaxed">
              {project.description}
            </p>
          </div>

          {/* Scope of Work */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Scope of Work
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {project.scopeOfWork.map((scope, idx) => (
                <div key={idx} className="flex items-start gap-2.5 bg-neutral-50 p-3.5 rounded-sm border border-neutral-100">
                  <CheckCircle2 className="w-4 h-4 text-[#F26B21] shrink-0 mt-0.5" />
                  <span className="text-xs text-neutral-800 font-medium leading-normal">{scope}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Action */}
          <div className="pt-6 border-t border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-neutral-500">
              Planning a similar commercial project in Calgary?
            </p>
            <button
              onClick={() => {
                onClose();
                onContactForSimilar(project.title);
              }}
              className="bg-[#111111] hover:bg-[#F26B21] text-white text-xs font-semibold px-6 py-3 rounded-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Discuss Similar Project</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
