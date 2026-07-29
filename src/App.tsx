import React, { useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { EditorialStatement } from './components/EditorialStatement';
import { FeaturedProjects } from './components/FeaturedProjects';
import { ProjectTenderForm } from './components/ProjectTenderForm';
import { Footer } from './components/Footer';

// Sub-pages / Boards
import { ProjectsPage } from './components/ProjectsPage';
import { ServicesPage } from './components/ServicesPage';
import { AboutPage } from './components/AboutPage';
import { ClientsPage } from './components/ClientsPage';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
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

  const handleNavigateTab = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-[#111111] font-sans selection:bg-[#f25822] selection:text-white flex flex-col justify-between">
      <div>
        {/* Navigation Header */}
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenTenderModal={() => handleOpenTender()}
        />

        {/* Tab 01: HOME / MAIN PAGE */}
        {activeTab === 'home' && (
          <main className="animate-fadeIn">
            <HeroSection
              onOpenTenderModal={() => handleOpenTender()}
              onExploreWork={() => handleNavigateTab('projects')}
            />
            <EditorialStatement />
            <FeaturedProjects onOpenTenderWithScope={(title) => handleOpenTender({ projectType: title })} />
            <ProjectTenderForm />
          </main>
        )}

        {/* Tab 02: WORK / PROJECTS BOARD */}
        {activeTab === 'projects' && (
          <main className="animate-fadeIn">
            <ProjectsPage onOpenTenderWithScope={(title) => handleOpenTender({ projectType: title })} />
          </main>
        )}

        {/* Tab 03: SERVICES BOARD */}
        {activeTab === 'services' && (
          <main className="animate-fadeIn">
            <ServicesPage onOpenTenderWithService={(title) => handleOpenTender({ projectType: title })} />
          </main>
        )}

        {/* Tab 04: ABOUT BOARD */}
        {activeTab === 'about' && (
          <main className="animate-fadeIn">
            <AboutPage onOpenTenderModal={() => handleOpenTender()} />
          </main>
        )}

        {/* Tab 05: CLIENTS BOARD */}
        {activeTab === 'clients' && (
          <main className="animate-fadeIn">
            <ClientsPage onOpenTenderModal={() => handleOpenTender()} />
          </main>
        )}
      </div>

      {/* Footer */}
      <Footer
        onNavigateTab={handleNavigateTab}
        onOpenTenderModal={() => handleOpenTender()}
      />

      {/* Project Tender Modal */}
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
