import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { About } from './components/About';
import { AdminPanelModal, type AdminStatus } from './components/AdminPanelModal';
import { AmbientBackground } from './components/AmbientBackground';
import { Contact } from './components/Contact';
import { CustomCursor } from './components/CustomCursor';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navigation } from './components/Navigation';
import { SelectedWork } from './components/SelectedWork';
import { TechnicalProficiency } from './components/TechnicalProficiency';
import { PROJECTS, type ProjectEntry } from './data/portfolio';
import { useActiveSection } from './hooks/useActiveSection';
import { useTheme } from './hooks/useTheme';

interface ServerPortfolioPayload {
  customProjects: Array<{
    id?: string;
    categoryTag: string;
    badgeTopLeft: string;
    status: string;
    title: string;
    description: string;
    technologies: string[];
    url: string | null;
    previewImage: string | null;
    previewAlt?: string;
    layoutReversed?: boolean;
    isUserAdded?: boolean;
  }>;
  projectOverrides: Record<
    string,
    Partial<{
      categoryTag: string;
      badgeTopLeft: string;
      status: string;
      title: string;
      description: string;
      technologies: string[];
      url: string | null;
      previewImage: string | null;
      previewAlt?: string;
    }>
  >;
  removedProjectIds: string[];
  portraitUrl: string | null;
}

export default function App() {
  const activeSection = useActiveSection();
  const { theme, setTheme } = useTheme();

  // In-memory Admin Bearer token (never persisted in localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminStatus, setAdminStatus] = useState<AdminStatus>({
    configured: false,
    envManaged: false,
    authenticated: false,
    email: null,
  });

  const [serverData, setServerData] = useState<ServerPortfolioPayload>({
    customProjects: [],
    projectOverrides: {},
    removedProjectIds: [],
    portraitUrl: null,
  });

  const fetchPortfolioData = useCallback(async () => {
    try {
      const res = await fetch('/api/portfolio');
      if (!res.ok) return;
      const data = (await res.json()) as ServerPortfolioPayload;
      setServerData({
        customProjects: Array.isArray(data.customProjects) ? data.customProjects : [],
        projectOverrides: data.projectOverrides || {},
        removedProjectIds: Array.isArray(data.removedProjectIds) ? data.removedProjectIds : [],
        portraitUrl: data.portraitUrl ?? null,
      });
    } catch {
      // Keep default portfolio items if offline
    }
  }, []);

  const fetchAdminStatus = useCallback(async () => {
    try {
      const headers: Record<string, string> = {};
      if (adminToken) {
        headers.Authorization = `Bearer ${adminToken}`;
      }
      const res = await fetch('/api/admin/status', { headers });
      if (!res.ok) return;
      const status = (await res.json()) as AdminStatus;
      setAdminStatus(status);
      if (!status.authenticated && adminToken) {
        setAdminToken(null);
      }
    } catch {
      // Ignore network errors
    }
  }, [adminToken]);

  useEffect(() => {
    fetchPortfolioData();
  }, [fetchPortfolioData]);

  useEffect(() => {
    fetchAdminStatus();
  }, [fetchAdminStatus]);

  useEffect(() => {
    if (isAdminModalOpen) {
      fetchAdminStatus();
    }
  }, [isAdminModalOpen, fetchAdminStatus]);

  const mergedProjects: ProjectEntry[] = useMemo(() => {
    const baseFiltered = PROJECTS.filter(
      (item) => !serverData.removedProjectIds.includes(item.id),
    ).map((item) => {
      const override = serverData.projectOverrides[item.id];
      if (!override) return item;
      return {
        ...item,
        ...override,
        technologies:
          override.technologies && override.technologies.length
            ? override.technologies
            : item.technologies,
      };
    });

    const added: ProjectEntry[] = serverData.customProjects.map((item, idx) => ({
      id: item.id || `custom-${idx}`,
      index: '00',
      categoryTag: item.categoryTag || 'Web Application',
      badgeTopLeft: item.badgeTopLeft || item.status || 'Project',
      status: item.status || 'Completed',
      title: item.title,
      description: item.description,
      technologies: item.technologies?.length ? item.technologies : ['Full-Stack'],
      url: item.url ?? null,
      ctaLabel: 'VIEW DETAILS',
      previewImage: item.previewImage ?? null,
      previewAlt: item.previewAlt || `${item.title} preview`,
      layoutReversed: (baseFiltered.length + idx) % 2 === 1,
      isUserAdded: true,
    }));

    return [...baseFiltered, ...added].map((project, idx) => ({
      ...project,
      index: String(idx + 1).padStart(2, '0'),
    }));
  }, [serverData]);

  const handleAuthSuccess = (nextToken: string, email: string) => {
    setAdminToken(nextToken);
    setAdminStatus((prev) => ({
      ...prev,
      configured: true,
      authenticated: true,
      email,
    }));
  };

  const handleLogout = () => {
    setAdminToken(null);
    setAdminStatus((prev) => ({
      ...prev,
      authenticated: false,
      email: null,
    }));
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-transparent text-ink selection:bg-accent selection:text-accent-contrast antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:border focus:border-accent focus:bg-canvas-ink focus:px-4 focus:py-2 focus:text-xs focus:uppercase focus:tracking-[0.1em] focus:text-ink"
        >
          Skip to content
        </a>

        <AmbientBackground theme={theme} />
        <CustomCursor theme={theme} />
        <Navigation activeSection={activeSection} theme={theme} onSelectTheme={setTheme} />

        <main id="main-content" className="w-full pt-20 pb-12 bg-transparent relative z-10">
          <div className="flex flex-col w-full">
            <Hero />
            <SelectedWork
              theme={theme}
              projects={mergedProjects}
              isAdminAuthenticated={adminStatus.authenticated}
              onOpenAdmin={() => setIsAdminModalOpen(true)}
            />
            <About portraitUrl={serverData.portraitUrl} />
            <TechnicalProficiency />
            <Contact />
          </div>
        </main>

        <Footer
          isAdminAuthenticated={adminStatus.authenticated}
          onOpenAdmin={() => setIsAdminModalOpen(true)}
        />

        <AdminPanelModal
          isOpen={isAdminModalOpen}
          onClose={() => setIsAdminModalOpen(false)}
          token={adminToken}
          adminStatus={adminStatus}
          projects={mergedProjects}
          portraitUrl={serverData.portraitUrl}
          onAuthSuccess={handleAuthSuccess}
          onLogout={handleLogout}
          onRefreshData={fetchPortfolioData}
          onRefreshStatus={fetchAdminStatus}
        />
      </div>
    </MotionConfig>
  );
}
