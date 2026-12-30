import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearAllModelBinaries,
  CustomModelMeta,
  deleteModelBinary,
  saveModelBinary,
} from '../data/custom3dStorage';
import {
  CONTACT_INFO,
  PROJECTS,
  ProjectItem,
  SERVICES,
  ServiceItem,
  SiteLang,
  UI_TRANSLATIONS,
} from '../data/siteContent';

export interface HeroTextOverride {
  line1: string;
  line2: string;
  subtitleLine1: string;
  subtitleLine2: string;
  cta: string;
}

export interface HeroMetaConfig {
  licenseCode: string;
  licenseLabel: string;
  sinceTitle: string;
  sinceCity: string;
}

export interface CredentialItem {
  code: string;
  text: string;
}

export type HeroDisplayMode = 'carousel' | '3d';

export interface SiteCmsData {
  schemaVersion?: number;
  heroDisplayMode: HeroDisplayMode;
  showProjectsCarousel: boolean;
  heroOverrides: Record<SiteLang, HeroTextOverride>;
  heroMeta: HeroMetaConfig;
  credentialsBar: CredentialItem[];
  projects: ProjectItem[];
  services: ServiceItem[];
  contactInfo: typeof CONTACT_INFO;
  customModels: CustomModelMeta[];
  defaultModelId: string;
  accentColor: string;
  adminPin: string;
}

const CMS_STORAGE_KEY = 'ep_kz_cms_v1';

function buildDefaultCms(): SiteCmsData {
  return {
    schemaVersion: 4,
    heroDisplayMode: 'carousel',
    showProjectsCarousel: false,
    heroOverrides: {
      RU: {
        line1: UI_TRANSLATIONS.RU.hero.line1,
        line2: UI_TRANSLATIONS.RU.hero.line2,
        subtitleLine1: UI_TRANSLATIONS.RU.hero.subtitleLine1,
        subtitleLine2: UI_TRANSLATIONS.RU.hero.subtitleLine2,
        cta: UI_TRANSLATIONS.RU.hero.cta,
      },
      KZ: {
        line1: UI_TRANSLATIONS.KZ.hero.line1,
        line2: UI_TRANSLATIONS.KZ.hero.line2,
        subtitleLine1: UI_TRANSLATIONS.KZ.hero.subtitleLine1,
        subtitleLine2: UI_TRANSLATIONS.KZ.hero.subtitleLine2,
        cta: UI_TRANSLATIONS.KZ.hero.cta,
      },
      EN: {
        line1: UI_TRANSLATIONS.EN.hero.line1,
        line2: UI_TRANSLATIONS.EN.hero.line2,
        subtitleLine1: UI_TRANSLATIONS.EN.hero.subtitleLine1,
        subtitleLine2: UI_TRANSLATIONS.EN.hero.subtitleLine2,
        cta: UI_TRANSLATIONS.EN.hero.cta,
      },
    },
    heroMeta: {
      licenseCode: 'ГСЛ-19005185',
      licenseLabel: 'Лицензия II кат.',
      sinceTitle: 'С 2013 года',
      sinceCity: 'г. Шымкент · РК',
    },
    credentialsBar: [
      { code: '01 · НАПРАВЛЕНИЕ', text: 'Промышленные и общественные объекты' },
      { code: '02 · ДОКУМЕНТАЦИЯ', text: 'Комплексная ПСД · BIM · Инженерные сети' },
      { code: '03 · СОПРОВОЖДЕНИЕ', text: 'Госэкспертиза и авторский надзор' },
      { code: '04 · ПОРТФОЛИО', text: '7 объектов · 36 ракурсов · 3D 360°' },
    ],
    projects: PROJECTS.map((p) => ({
      ...p,
      photos: [...p.photos],
      specs: p.specs.map((s) => ({ ...s })),
    })),
    services: SERVICES.map((s) => ({ ...s, deliverables: [...s.deliverables] })),
    contactInfo: { ...CONTACT_INFO },
    customModels: [],
    defaultModelId: 'ep00',
    accentColor: '#006570',
    adminPin: '2026',
  };
}

function readInitialCms(): SiteCmsData {
  const defaults = buildDefaultCms();
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(CMS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<SiteCmsData>;
    return {
      ...defaults,
      ...parsed,
      heroOverrides: {
        RU: { ...defaults.heroOverrides.RU, ...(parsed.heroOverrides?.RU ?? {}) },
        KZ: { ...defaults.heroOverrides.KZ, ...(parsed.heroOverrides?.KZ ?? {}) },
        EN: { ...defaults.heroOverrides.EN, ...(parsed.heroOverrides?.EN ?? {}) },
      },
      heroMeta: { ...defaults.heroMeta, ...(parsed.heroMeta ?? {}) },
      credentialsBar:
        Array.isArray(parsed.credentialsBar) && parsed.credentialsBar.length === 4
          ? parsed.credentialsBar
          : defaults.credentialsBar,
      projects:
        Array.isArray(parsed.projects) && parsed.projects.length > 0
          ? parsed.projects
          : defaults.projects,
      services:
        Array.isArray(parsed.services) && parsed.services.length > 0
          ? parsed.services
          : defaults.services,
      contactInfo: { ...defaults.contactInfo, ...(parsed.contactInfo ?? {}) },
      customModels: Array.isArray(parsed.customModels) ? parsed.customModels : [],
      schemaVersion: 4,
      heroDisplayMode:
        parsed.schemaVersion !== 3 && parsed.schemaVersion !== 4
          ? 'carousel'
          : parsed.heroDisplayMode === '3d'
            ? '3d'
            : 'carousel',
      showProjectsCarousel:
        parsed.schemaVersion === 4 ? Boolean(parsed.showProjectsCarousel) : false,
      defaultModelId:
        parsed.schemaVersion !== 2 && parsed.defaultModelId === 'ep01'
          ? 'ep00'
          : parsed.defaultModelId || 'ep00',
    };
  } catch {
    return defaults;
  }
}

interface SiteContentContextValue {
  cms: SiteCmsData;
  activeHeroModelId: string;
  setActiveHeroModelId: (id: string) => void;
  updateHero: (lang: SiteLang, patch: Partial<HeroTextOverride>) => void;
  updateHeroMeta: (patch: Partial<HeroMetaConfig>) => void;
  updateCredentialsBar: (next: CredentialItem[]) => void;
  updateProjects: (next: ProjectItem[]) => void;
  updateServices: (next: ServiceItem[]) => void;
  updateContact: (patch: Partial<typeof CONTACT_INFO>) => void;
  addCustomModel: (meta: CustomModelMeta, file: Blob) => Promise<void>;
  updateCustomModel: (id: string, patch: Partial<CustomModelMeta>) => void;
  removeCustomModel: (id: string) => Promise<void>;
  setHeroDisplayMode: (mode: HeroDisplayMode) => void;
  setShowProjectsCarousel: (show: boolean) => void;
  setDefaultModelId: (id: string) => void;
  setAccentColor: (hex: string) => void;
  setAdminPin: (pin: string) => void;
  exportJson: () => string;
  importJson: (raw: string) => { ok: boolean; error?: string };
  resetAll: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

export const SiteContentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [cms, setCms] = useState<SiteCmsData>(() => readInitialCms());
  const [activeHeroModelId, setActiveHeroModelId] = useState<string>(() => {
    const init = readInitialCms();
    return init.defaultModelId || 'ep00';
  });

  // Persist CMS data to localStorage safely
  useEffect(() => {
    try {
      window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(cms));
    } catch {
      // Ignore quota exceeded warnings cleanly
    }
  }, [cms]);

  // Apply live CSS accent color variables
  useEffect(() => {
    const color = cms.accentColor || '#006570';
    document.documentElement.style.setProperty('--brand-teal', color);
    document.documentElement.style.setProperty('--color-teal-brand', color);
  }, [cms.accentColor]);

  const updateHero = useCallback((lang: SiteLang, patch: Partial<HeroTextOverride>) => {
    setCms((prev) => ({
      ...prev,
      heroOverrides: {
        ...prev.heroOverrides,
        [lang]: { ...prev.heroOverrides[lang], ...patch },
      },
    }));
  }, []);

  const updateHeroMeta = useCallback((patch: Partial<HeroMetaConfig>) => {
    setCms((prev) => ({ ...prev, heroMeta: { ...prev.heroMeta, ...patch } }));
  }, []);

  const updateCredentialsBar = useCallback((next: CredentialItem[]) => {
    setCms((prev) => ({ ...prev, credentialsBar: next }));
  }, []);

  const updateProjects = useCallback((next: ProjectItem[]) => {
    setCms((prev) => ({ ...prev, projects: next }));
  }, []);

  const updateServices = useCallback((next: ServiceItem[]) => {
    setCms((prev) => ({ ...prev, services: next }));
  }, []);

  const updateContact = useCallback((patch: Partial<typeof CONTACT_INFO>) => {
    setCms((prev) => ({ ...prev, contactInfo: { ...prev.contactInfo, ...patch } }));
  }, []);

  const addCustomModel = useCallback(async (meta: CustomModelMeta, file: Blob) => {
    await saveModelBinary(meta.id, file);
    setCms((prev) => ({
      ...prev,
      customModels: [...prev.customModels, meta],
    }));
  }, []);

  const updateCustomModel = useCallback((id: string, patch: Partial<CustomModelMeta>) => {
    setCms((prev) => ({
      ...prev,
      customModels: prev.customModels.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  }, []);

  const removeCustomModel = useCallback(async (id: string) => {
    await deleteModelBinary(id).catch(() => {});
    setCms((prev) => ({
      ...prev,
      customModels: prev.customModels.filter((m) => m.id !== id),
      defaultModelId: prev.defaultModelId === id ? 'ep00' : prev.defaultModelId,
    }));
    setActiveHeroModelId((prev) => (prev === id ? 'ep00' : prev));
  }, []);

  const setHeroDisplayMode = useCallback((mode: HeroDisplayMode) => {
    setCms((prev) => ({ ...prev, heroDisplayMode: mode }));
  }, []);

  const setShowProjectsCarousel = useCallback((show: boolean) => {
    setCms((prev) => ({ ...prev, showProjectsCarousel: show }));
  }, []);

  const setDefaultModelId = useCallback((id: string) => {
    setCms((prev) => ({ ...prev, defaultModelId: id }));
  }, []);

  const setAccentColor = useCallback((hex: string) => {
    setCms((prev) => ({ ...prev, accentColor: hex }));
  }, []);

  const setAdminPin = useCallback((pin: string) => {
    setCms((prev) => ({ ...prev, adminPin: pin }));
  }, []);

  const exportJson = useCallback(() => JSON.stringify(cms, null, 2), [cms]);

  const importJson = useCallback((raw: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(raw) as Partial<SiteCmsData>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Некорректный формат JSON' };
      }
      const defaults = buildDefaultCms();
      setCms({
        ...defaults,
        ...parsed,
        heroOverrides: {
          RU: { ...defaults.heroOverrides.RU, ...(parsed.heroOverrides?.RU ?? {}) },
          KZ: { ...defaults.heroOverrides.KZ, ...(parsed.heroOverrides?.KZ ?? {}) },
          EN: { ...defaults.heroOverrides.EN, ...(parsed.heroOverrides?.EN ?? {}) },
        },
        heroMeta: { ...defaults.heroMeta, ...(parsed.heroMeta ?? {}) },
        contactInfo: { ...defaults.contactInfo, ...(parsed.contactInfo ?? {}) },
        customModels: Array.isArray(parsed.customModels) ? parsed.customModels : [],
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Ошибка разбора JSON-файла' };
    }
  }, []);

  const resetAll = useCallback(async () => {
    await clearAllModelBinaries().catch(() => {});
    const defaults = buildDefaultCms();
    setCms(defaults);
    setActiveHeroModelId('ep00');
    try {
      window.localStorage.removeItem(CMS_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return (
    <SiteContentContext.Provider
      value={{
        cms,
        activeHeroModelId,
        setActiveHeroModelId,
        updateHero,
        updateHeroMeta,
        updateCredentialsBar,
        updateProjects,
        updateServices,
        updateContact,
        addCustomModel,
        updateCustomModel,
        removeCustomModel,
        setHeroDisplayMode,
        setShowProjectsCarousel,
        setDefaultModelId,
        setAccentColor,
        setAdminPin,
        exportJson,
        importJson,
        resetAll,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
};

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used inside SiteContentProvider');
  }
  return ctx;
}
