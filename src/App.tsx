import React, { useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { EditorialStatement } from './components/EditorialStatement';
import { NumberedServices } from './components/NumberedServices';
import { FeaturedProjects } from './components/FeaturedProjects';
import { StructuredProcess } from './components/StructuredProcess';
import { CommercialEstimator } from './components/CommercialEstimator';
import { SafetyAndCredentials } from './components/SafetyAndCredentials';
import { ProjectTenderForm } from './components/ProjectTenderForm';
import { Footer } from './components/Footer';

export default function App() {
  const [tenderModalOpen, setTenderModalOpen] = useState(false);
  const [tenderParams, setTenderParams] = useState({
    projectType: 'tenant-improvements',
    approxSqFt: '',
    estimatedBudget: '',
  });

  const handleOpenTender = (params?: { projectType?: string; approxSqFt?: string; estimatedBudget?: string }) => {
    if (params) {
      setTenderParams({
        projectType: params.projectType || 'tenant-improvements',
        approxSqFt: params.approxSqFt || '',
        estimatedBudget: params.estimatedBudget || '',
      });
    }
    setTenderModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#0e0f12] text-neutral-100 font-sans selection:bg-[#f25822] selection:text-white">
      {/* Fixed Architectural Header */}
      <Header onOpenTenderModal={() => handleOpenTender()} />

      {/* Hero Section */}
      <HeroSection onOpenTenderModal={() => handleOpenTender()} />

      {/* Editorial Positioning & Philosophy Statement */}
      <EditorialStatement />

      {/* 01-05 Numbered Services Presentation */}
      <NumberedServices onOpenTenderWithService={(title) => handleOpenTender({ projectType: title })} />

      {/* Featured Calgary Commercial Projects Portfolio */}
      <FeaturedProjects onOpenTenderWithScope={(title) => handleOpenTender({ projectType: title })} />

      {/* 4-Step Structured Process */}
      <StructuredProcess onOpenTenderModal={() => handleOpenTender()} />

      {/* Interactive Calgary Commercial Budget Estimator */}
      <CommercialEstimator onSelectForTender={(params) => handleOpenTender(params)} />

      {/* Alberta Safety & COR Credentials */}
      <SafetyAndCredentials />

      {/* Direct Project Tender RFP Section */}
      <ProjectTenderForm />

      {/* Editorial Footer */}
      <Footer onOpenTenderModal={() => handleOpenTender()} />

      {/* Standalone Project Tender Modal (When triggered from Header/Estimator/Cards) */}
      {tenderModalOpen && (
        <ProjectTenderForm
          isOpenAsModal={true}
          onCloseModal={() => setTenderModalOpen(false)}
          initialProjectType={tenderParams.projectType}
          initialSqFt={tenderParams.approxSqFt}
          initialBudget={tenderParams.estimatedBudget}
        />
      )}
    </div>
  );
}
