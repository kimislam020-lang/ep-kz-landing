import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { CadIntro } from './components/CadIntro';
import { ContactSection } from './components/ContactSection';
import { DocumentsSection } from './components/DocumentsSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProcessSection } from './components/ProcessSection';
import { ProjectAlbumSection } from './components/ProjectAlbumSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ServicesSection } from './components/ServicesSection';
import { StudioSection } from './components/StudioSection';
import { TrustedBySection } from './components/TrustedBySection';
import { useSiteContent } from './context/SiteContentContext';
import { PAGE_TITLE, SKIP_TO_CONTENT } from './data/i18n';
import { ProjectItem, SiteLang } from './data/siteContent';
import { prefersReducedMotion, ScrollTrigger } from './motion/gsapSetup';
import { ScrollProgressRail } from './motion/ScrollProgressRail';
import { SectionTransition } from './motion/SectionTransition';

const LazyAdminPanel = React.lazy(() =>
  import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel })),
);
const LazyProjectDrawer = React.lazy(() =>
  import('./components/ProjectDrawer').then((m) => ({ default: m.ProjectDrawer })),
);

const LANG_STORAGE_KEY = 'ep_kz_lang';

function readInitialLang(): SiteLang {
  if (typeof window === 'undefined') return 'RU';
  const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
  if (saved === 'KZ' || saved === 'RU' || saved === 'EN') return saved;
  return 'RU';
}

export function App() {
  const { cms, setActiveHeroModelId, setHeroDisplayMode } = useSiteContent();
  const [introActive, setIntroActive] = useState<boolean>(() =>
    typeof window === 'undefined' ? false : window.location.hash !== '#admin',
  );
  const [lang, setLang] = useState<SiteLang>(readInitialLang);
  const [sectionVeil, setSectionVeil] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  // Secret shortcut Ctrl+Shift+A or URL hash #admin to open Admin Panel
  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === '#admin') {
        setIntroActive(false);
        setAdminOpen(true);
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a' || e.key === 'Ф' || e.key === 'ф')) {
        e.preventDefault();
        setIntroActive(false);
        setAdminOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', checkHash);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleJumpTo3DModel = useCallback(
    (modelId: string) => {
      setAdminOpen(false);
      setHeroDisplayMode('3d');
      setActiveHeroModelId(modelId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setActiveHeroModelId, setHeroDisplayMode],
  );

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [briefPrefill, setBriefPrefill] = useState<{
    category?: string;
    title?: string;
  }>({});

  const handleChangeLang = useCallback((nextLang: SiteLang) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang =
      lang === 'KZ' ? 'kk' : lang === 'EN' ? 'en' : 'ru';
    document.title = PAGE_TITLE[lang];
  }, [lang]);

  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(id);
  }, [cms.showProjectsCarousel]);

  const handleIntroComplete = useCallback(() => {
    setIntroActive(false);
    window.setTimeout(() => ScrollTrigger.refresh(), 80);
  }, []);

  // Mask-based smooth section transition (zero white flash, zero abrupt jump)
  const handleNavigateSection = useCallback((href: string) => {
    const target = document.querySelector(href);
    if (!target) return;

    if (prefersReducedMotion()) {
      target.scrollIntoView({ behavior: 'auto' });
      return;
    }

    setSectionVeil(true);
    window.setTimeout(() => {
      target.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => setSectionVeil(false), 260);
    }, 140);
  }, []);

  const handleSelectProject = useCallback(
    (project: ProjectItem, photoIndex = 0) => {
      setSelectedProject(project);
      setSelectedPhotoIndex(photoIndex);
    },
    [],
  );

  const handleDiscussProject = useCallback((category: string, title: string) => {
    setSelectedProject(null);
    setBriefPrefill({ category, title });
    window.requestAnimationFrame(() => {
      const target = document.getElementById('contact');
      target?.scrollIntoView({ behavior: 'smooth' });
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#333333]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:bg-[#006570] focus:px-4 focus:py-2 focus:text-[13px] focus:font-medium focus:text-white focus:shadow-lg"
      >
        {SKIP_TO_CONTENT[lang]}
      </a>
      <ScrollProgressRail />
      <SectionTransition active={sectionVeil} />

      <Header
        logoDocked={!introActive}
        lang={lang}
        onChangeLang={handleChangeLang}
        onNavigateSection={handleNavigateSection}
      />

      <main id="main-content">
        <Hero
          lang={lang}
          logoDocked={!introActive}
          onSelectProject={handleSelectProject}
          onNavigateSection={handleNavigateSection}
        />
        {cms.showProjectsCarousel && (
          <ProjectsSection lang={lang} onSelectProject={handleSelectProject} />
        )}
        <ProjectAlbumSection lang={lang} onSelectProject={handleSelectProject} />
        <StudioSection lang={lang} />
        <ServicesSection lang={lang} />
        <TrustedBySection lang={lang} />
        <ProcessSection lang={lang} />
        <DocumentsSection lang={lang} />
        <ContactSection
          lang={lang}
          preselectedType={briefPrefill.category}
          preselectedNote={briefPrefill.title}
        />
      </main>

      <Footer
        lang={lang}
        onNavigateSection={handleNavigateSection}
      />

      {introActive && (
        <CadIntro
          lang={lang}
          active={introActive}
          variant="cad"
          onComplete={handleIntroComplete}
        />
      )}

      {selectedProject && (
        <Suspense fallback={null}>
          <LazyProjectDrawer
            lang={lang}
            project={selectedProject}
            initialPhotoIndex={selectedPhotoIndex}
            onClose={() => setSelectedProject(null)}
            onDiscussProject={handleDiscussProject}
          />
        </Suspense>
      )}

      {adminOpen && (
        <Suspense fallback={null}>
          <LazyAdminPanel
            open={adminOpen}
            onClose={() => setAdminOpen(false)}
            lang={lang}
            onJumpTo3DModel={handleJumpTo3DModel}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
