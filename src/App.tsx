import React, { useState, useEffect, useCallback } from 'react';
import { NavPage, Project, IndustryItem } from './types';
import { SiteContentProvider } from './context/SiteContentContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { AboutPage } from './components/AboutPage';
import { ProjectsPage } from './components/ProjectsPage';
import { ServicesPage } from './components/ServicesPage';
import { IndustriesPage } from './components/IndustriesPage';
import { ContactPage } from './components/ContactPage';
import { ProjectModal } from './components/ProjectModal';
import { IndustryModal } from './components/IndustryModal';
import { AdminDashboard } from './components/AdminDashboard';

function getInitialPageFromUrl(): NavPage {
  if (typeof window === 'undefined') return 'home';

  const pathname = window.location.pathname.toLowerCase().replace(/^\/+|\/+$/g, '');
  const hash = window.location.hash.toLowerCase().replace(/^[#\/!]+|\/+$/g, '');
  const searchParams = new URLSearchParams(window.location.search);
  const queryPage = (searchParams.get('page') || searchParams.get('p') || '').toLowerCase();
  const hasAdminQuery = searchParams.has('admin');

  if (pathname === 'admin' || hash === 'admin' || queryPage === 'admin' || hasAdminQuery) return 'admin';
  if (pathname === 'about' || hash === 'about' || queryPage === 'about') return 'about';
  if (pathname === 'projects' || hash === 'projects' || queryPage === 'projects') return 'projects';
  if (pathname === 'services' || hash === 'services' || queryPage === 'services') return 'services';
  if (pathname === 'industries' || hash === 'industries' || queryPage === 'industries') return 'industries';
  if (pathname === 'contact' || hash === 'contact' || queryPage === 'contact') return 'contact';

  return 'home';
}

function AppContent() {
  const [currentPage, setCurrentPage] = useState<NavPage>(getInitialPageFromUrl);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [activeIndustry, setActiveIndustry] = useState<IndustryItem | null>(null);
  const [contactSubject, setContactSubject] = useState<string>('');

  const handleNavigate = useCallback((page: NavPage, updateHistory = true) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (updateHistory && typeof window !== 'undefined') {
      const targetPath = page === 'home' ? '/' : `/${page}`;
      if (window.location.pathname !== targetPath && window.location.hash !== `#${page}`) {
        window.history.pushState({ page }, '', targetPath);
      }
    }
  }, []);

  // Listen to browser URL changes (back/forward or user entering URL)
  useEffect(() => {
    const handleLocationChange = () => {
      const detectedPage = getInitialPageFromUrl();
      setCurrentPage(detectedPage);
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);

    // Also support keyboard shortcut (Ctrl+Shift+A or Cmd+Shift+A) for immediate quick access
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        handleNavigate('admin');
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleNavigate]);

  const handleOpenContactWithSubject = (subject: string) => {
    setContactSubject(subject);
    handleNavigate('contact');
  };

  if (currentPage === 'admin') {
    return <AdminDashboard onNavigate={handleNavigate} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111] antialiased selection:bg-[#F26B21] selection:text-white">
      {/* Sticky Navigation */}
      <Navbar currentPage={currentPage} onNavigate={handleNavigate} />

      {/* Main Page Content */}
      <main className="flex-grow">
        {currentPage === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onSelectProject={(project) => setActiveProject(project)}
            onSelectIndustry={(industry) => setActiveIndustry(industry)}
          />
        )}

        {currentPage === 'about' && (
          <AboutPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'projects' && (
          <ProjectsPage
            onSelectProject={(project) => setActiveProject(project)}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'services' && (
          <ServicesPage
            onNavigate={handleNavigate}
            onContactForService={handleOpenContactWithSubject}
          />
        )}

        {currentPage === 'industries' && (
          <IndustriesPage
            onSelectIndustry={(industry) => setActiveIndustry(industry)}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'contact' && (
          <ContactPage initialSubject={contactSubject} />
        )}
      </main>

      {/* Global Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Project Detail Modal */}
      {activeProject && (
        <ProjectModal
          project={activeProject}
          onClose={() => setActiveProject(null)}
          onContactForSimilar={(title) => {
            setActiveProject(null);
            handleOpenContactWithSubject(`Similar to ${title}`);
          }}
        />
      )}

      {/* Industry Detail Modal */}
      {activeIndustry && (
        <IndustryModal
          industry={activeIndustry}
          onClose={() => setActiveIndustry(null)}
          onContactForIndustry={(title) => {
            setActiveIndustry(null);
            handleOpenContactWithSubject(`${title} Commercial Construction`);
          }}
        />
      )}
    </div>
  );
}

export function App() {
  return (
    <SiteContentProvider>
      <AppContent />
    </SiteContentProvider>
  );
}

export default App;
