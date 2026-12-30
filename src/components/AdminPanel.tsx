import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Briefcase,
  Check,
  Download,
  Eye,
  ImagePlus,
  LayoutTemplate,
  Lock,
  Palette,
  Phone,
  Play,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { CustomModelMeta } from '../data/custom3dStorage';
import { ProjectCategory, ProjectItem, ServiceItem, SiteLang } from '../data/siteContent';
import { MODEL_CONFIGS } from '../data/modelConfigs';

type AdminTab = 'models' | 'hero' | 'projects' | 'services' | 'contact' | 'design';

interface AdminPanelProps {
  open: boolean;
  onClose: () => void;
  lang: SiteLang;
  onJumpTo3DModel: (id: string) => void;
}

const SESSION_UNLOCK_KEY = 'ep_kz_admin_unlocked';
const MAX_MODEL_BYTES = 50 * 1024 * 1024; // 50 MB

const ACCENT_SWATCHES = [
  { label: 'EP Petrol', hex: '#006570' },
  { label: 'Deep Slate', hex: '#1F4E5F' },
  { label: 'Steel Blue', hex: '#1E526E' },
  { label: 'Forest Arch', hex: '#1E5A4E' },
  { label: 'Graphite', hex: '#2E3A40' },
  { label: 'Terracotta', hex: '#9A432A' },
];

const PROJECT_CATS: Exclude<ProjectCategory, 'Все'>[] = [
  'Промышленные',
  'Общественные и курортные',
  'Административные',
];

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} МБ`;
}

// Client-side Canvas2D resize for localStorage-friendly project photo uploads
function resizeImageToDataUrl(file: File, maxDim = 1280, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Ошибка чтения файла'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Не удалось декодировать изображение'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas недоступен'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  open,
  onClose,
  lang,
  onJumpTo3DModel,
}) => {
  const {
    cms,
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
  } = useSiteContent();

  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [tab, setTab] = useState<AdminTab>('models');
  const [heroEditLang, setHeroEditLang] = useState<SiteLang>(lang);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(cms.projects[0]?.id ?? '');
  const [photoUrlDraft, setPhotoUrlDraft] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploadingModel, setUploadingModel] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);
  const [newPinDraft, setNewPinDraft] = useState('');

  const modelInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setHeroEditLang(lang);
  }, [lang]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800);
  };

  if (!open) return null;

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === cms.adminPin) {
      setUnlocked(true);
      setPinError('');
      setPinInput('');
      try {
        window.sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
      } catch {
        // ignore
      }
    } else {
      setPinError('Неверный PIN-код.');
    }
  };

  const handleUpload3DFile = async (file: File) => {
    setModelError(null);
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.glb') && !lower.endsWith('.gltf')) {
      setModelError('Поддерживаются только файлы .glb и .gltf.');
      return;
    }
    if (file.size > MAX_MODEL_BYTES) {
      setModelError('Файл превышает лимит 50 МБ.');
      return;
    }
    setUploadingModel(true);
    try {
      const baseName = file.name.replace(/\.(glb|gltf)$/i, '').replace(/[_-]+/g, ' ').trim();
      const shortLabel = baseName.length > 16 ? baseName.slice(0, 16) : baseName || '3D-объект';
      const meta: CustomModelMeta = {
        id: `custom-${Date.now()}`,
        shortLabel,
        fullName: baseName || 'Пользовательская 3D-модель',
        fileName: file.name,
        fileSizeBytes: file.size,
        scale: 1,
        rotationYDeg: 0,
        showGround: true,
        createdAt: Date.now(),
      };
      await addCustomModel(meta, file);
      showToast(`3D-модель «${meta.shortLabel}» загружена`);
    } catch (err) {
      setModelError(err instanceof Error ? err.message : 'Ошибка загрузки 3D-модели');
    } finally {
      setUploadingModel(false);
    }
  };

  const selectedProject =
    cms.projects.find((p) => p.id === selectedProjectId) ?? cms.projects[0] ?? null;

  const patchSelectedProject = (patch: Partial<ProjectItem>) => {
    if (!selectedProject) return;
    updateProjects(
      cms.projects.map((p) => (p.id === selectedProject.id ? { ...p, ...patch } : p)),
    );
  };

  const handleAddProject = () => {
    const newId = `proj-custom-${Date.now()}`;
    const newProj: ProjectItem = {
      id: newId,
      code: `EP-${String(cms.projects.length + 1).padStart(2, '0')}`,
      title: 'Новый проект EP.KZ',
      category: 'Промышленные',
      city: 'г. Шымкент',
      year: '2026',
      stage: 'ЭП / РП',
      status: 'В работе',
      image: '/images/projects/proj-01/01.jpg',
      photos: ['/images/projects/proj-01/01.jpg'],
      imageAlt: 'Новый проект EP.KZ',
      summary: 'Краткое описание архитектурного или инженерного проекта.',
      task: 'Задача заказчика.',
      solution: 'Предложенное проектное решение.',
      specs: [{ label: 'Разделы', value: 'АР / КМ / КЖ / ТХ' }],
      planType: 'office',
    };
    updateProjects([...cms.projects, newProj]);
    setSelectedProjectId(newId);
    showToast('Добавлен новый проект');
  };

  const handleDeleteProject = (id: string) => {
    if (cms.projects.length <= 1) {
      showToast('Нельзя удалить последний проект');
      return;
    }
    const next = cms.projects.filter((p) => p.id !== id);
    updateProjects(next);
    setSelectedProjectId(next[0].id);
    showToast('Проект удалён');
  };

  const handleUploadPhoto = async (file: File) => {
    if (!selectedProject) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      patchSelectedProject({ photos: [...selectedProject.photos, dataUrl] });
      showToast('Фото добавлено в альбом');
    } catch {
      showToast('Ошибка обработки фото');
    }
  };

  const handleAddPhotoUrl = () => {
    if (!selectedProject || !photoUrlDraft.trim()) return;
    const url = photoUrlDraft.trim();
    patchSelectedProject({ photos: [...selectedProject.photos, url] });
    setPhotoUrlDraft('');
    showToast('Фото по ссылке добавлено');
  };

  const handleAddService = () => {
    const item: ServiceItem = {
      id: `srv-${Date.now()}`,
      title: 'Новая услуга',
      duration: 'от 15 дней',
      summary: 'Описание услуги и состава работ.',
      deliverables: ['Разработка проектной документации'],
      format: 'PDF / DWG / RVT',
    };
    updateServices([...cms.services, item]);
    showToast('Услуга добавлена');
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ep-kz-site-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Резервная копия JSON скачана');
  };

  const handleImportBackup = async (file: File) => {
    const text = await file.text();
    const res = importJson(text);
    if (res.ok) showToast('Контент сайта успешно импортирован');
    else showToast(res.error ?? 'Ошибка импорта JSON');
  };

  const TABS: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'models', label: '3D-модели', icon: <Box className="h-3.5 w-3.5" /> },
    { id: 'hero', label: 'Главный экран', icon: <LayoutTemplate className="h-3.5 w-3.5" /> },
    { id: 'projects', label: 'Проекты и фото', icon: <ImagePlus className="h-3.5 w-3.5" /> },
    { id: 'services', label: 'Услуги', icon: <Briefcase className="h-3.5 w-3.5" /> },
    { id: 'contact', label: 'Контакты', icon: <Phone className="h-3.5 w-3.5" /> },
    { id: 'design', label: 'Дизайн и бэкап', icon: <Palette className="h-3.5 w-3.5" /> },
  ];

  const inputCls =
    'w-full border border-[#DCE3E6] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#333333] outline-none transition-colors focus:border-[#006570]';
  const labelCls = 'mb-1 block font-mono text-[10.5px] font-medium uppercase tracking-[0.04em] text-[#5C6669]';

  const heroModeSwitcher = (
    <div className="border border-[#DCE3E6] bg-[#FFFFFF] p-4">
      <h4 className="mb-3 font-mono text-[11px] font-semibold tracking-[0.06em] text-[#5C6669] uppercase">
        Режим первого экрана
      </h4>
      <div className="grid gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setHeroDisplayMode('carousel');
            showToast('Первый экран: Моушен-карусель');
          }}
          className={`flex flex-col items-start gap-1.5 border p-3.5 text-left transition-colors ${
            cms.heroDisplayMode === 'carousel'
              ? 'border-[#006570] bg-[#E8F2F3]'
              : 'border-[#DCE3E6] bg-[#FFFFFF] hover:border-[#006570]/60'
          }`}
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#333333]">
              <Play className="h-3.5 w-3.5 text-[#006570]" aria-hidden="true" />
              <span>Моушен-карусель</span>
            </span>
            {cms.heroDisplayMode === 'carousel' && (
              <span className="bg-[#006570] px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-white">
                Активна
              </span>
            )}
          </div>
          <p className="text-[11.5px] leading-[1.4] text-[#5C6669]">
            Полноэкранная карусель фото с плавным crossfade и движением камеры.
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setHeroDisplayMode('3d');
            showToast('Первый экран: 3D-модель 360°');
          }}
          className={`flex flex-col items-start gap-1.5 border p-3.5 text-left transition-colors ${
            cms.heroDisplayMode === '3d'
              ? 'border-[#006570] bg-[#E8F2F3]'
              : 'border-[#DCE3E6] bg-[#FFFFFF] hover:border-[#006570]/60'
          }`}
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#333333]">
              <Box className="h-3.5 w-3.5 text-[#006570]" aria-hidden="true" />
              <span>3D-модель 360°</span>
            </span>
            {cms.heroDisplayMode === '3d' && (
              <span className="bg-[#006570] px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-white">
                Активна
              </span>
            )}
          </div>
          <p className="text-[11.5px] leading-[1.4] text-[#5C6669]">
            Интерактивная 3D-модель (EP-00..EP-03 или .GLB) со слоями и режимом День/Ночь.
          </p>
        </button>
      </div>
    </div>
  );

  const secondCarouselToggle = (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-[#DCE3E6] bg-[#FFFFFF] p-4">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h4 className="text-[13.5px] font-semibold text-[#333333]">
            Вторая карусель проектов (3D-кольцо)
          </h4>
          <span
            className={`px-1.5 py-0.5 font-mono text-[9.5px] font-medium ${
              cms.showProjectsCarousel
                ? 'bg-[#006570] text-white'
                : 'bg-[#F0F4F5] text-[#5C6669]'
            }`}
          >
            {cms.showProjectsCarousel ? 'Вкл' : 'Выкл'}
          </span>
        </div>
        <p className="mt-1 text-[11.5px] leading-[1.4] text-[#5C6669]">
          Большая 3D-карусель портфолио сразу под первым экраном. По умолчанию отключена.
        </p>
      </div>

      <button
        type="button"
        aria-pressed={cms.showProjectsCarousel}
        onClick={() => {
          const next = !cms.showProjectsCarousel;
          setShowProjectsCarousel(next);
          showToast(
            next
              ? 'Вторая карусель проектов включена'
              : 'Вторая карусель проектов скрыта',
          );
        }}
        className={`relative inline-flex h-7 w-[54px] shrink-0 items-center rounded-full border transition-colors ${
          cms.showProjectsCarousel
            ? 'border-[#006570] bg-[#006570]'
            : 'border-[#B8C5C9] bg-[#E3EBED]'
        }`}
        aria-label="Включить или выключить вторую карусель проектов"
      >
        <span
          className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
            cms.showProjectsCarousel ? 'translate-x-[29px]' : 'translate-x-[3px]'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[90] flex justify-end bg-[#1D2427]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Админ-панель EP.KZ"
    >
      {/* Backdrop click */}
      <div className="flex-1" onClick={onClose} aria-hidden="true" />

      {/* Main Slide-Over Console */}
      <div className="relative flex h-full w-full max-w-[920px] flex-col border-l border-[#DCE3E6] bg-[#F0F4F5] text-[#333333] shadow-2xl">
        {/* Header Bar */}
        <header className="flex items-center justify-between border-b border-[#DCE3E6] bg-[#FFFFFF] px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-7 w-7 items-center justify-center bg-[#006570] text-[#FFFFFF]">
              <Box className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-[15px] font-semibold leading-tight text-[#333333]">
                EP.KZ · Админ-панель
              </h2>
              <p className="font-mono text-[10.5px] text-[#5C6669]">
                Локальное управление контентом и 3D-моделями (Ctrl+Shift+A)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть админ-панель"
            className="inline-flex h-8 w-8 items-center justify-center border border-[#DCE3E6] text-[#5C6669] transition-colors hover:border-[#006570] hover:text-[#333333]"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Live Toast */}
        {toast && (
          <div className="pointer-events-none absolute top-16 right-6 z-50 inline-flex items-center gap-2 border border-[#006570] bg-[#006570] px-3.5 py-2 text-[12px] font-medium text-[#FFFFFF] shadow-lg">
            <Check className="h-3.5 w-3.5" />
            <span>{toast}</span>
          </div>
        )}

        {/* PIN Gate */}
        {!unlocked ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <form
              onSubmit={handleUnlock}
              className="w-full max-w-[360px] border border-[#DCE3E6] bg-[#FFFFFF] p-7 shadow-sm"
            >
              <div className="mb-4 flex items-center gap-2.5 text-[#006570]">
                <Lock className="h-5 w-5" />
                <h3 className="text-[16px] font-semibold text-[#333333]">
                  Вход в панель управления
                </h3>
              </div>
              <p className="mb-5 text-[13px] leading-[1.5] text-[#5C6669]">
                Введите PIN-код для редактирования сайта и загрузки 3D-моделей.
                По умолчанию: <code className="bg-[#F0F4F5] px-1.5 py-0.5 font-mono text-[#006570]">2026</code>
              </p>
              <label className={labelCls} htmlFor="admin-pin-input">
                PIN-код
              </label>
              <input
                id="admin-pin-input"
                type="password"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError('');
                }}
                placeholder="Введите PIN"
                autoFocus
                className={inputCls}
              />
              {pinError && (
                <p className="mt-2 text-[12px] text-[#B83624]">{pinError}</p>
              )}
              <button
                type="submit"
                className="mt-5 w-full bg-[#006570] px-4 py-2.5 text-[13px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#00505A]"
              >
                Войти
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <nav
              className="flex flex-wrap gap-1 border-b border-[#DCE3E6] bg-[#FFFFFF] px-4 py-2 sm:px-6"
              role="tablist"
              aria-label="Разделы админ-панели"
            >
              {TABS.map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(t.id)}
                    className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                      active
                        ? 'border-[#006570] bg-[#006570] text-[#FFFFFF]'
                        : 'border-[#DCE3E6] bg-[#FFFFFF] text-[#5C6669] hover:border-[#006570] hover:text-[#333333]'
                    }`}
                  >
                    {t.icon}
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Scrollable Tab Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {/* ===== TAB 1: 3D MODELS ===== */}
              {tab === 'models' && (
                <div className="space-y-6">
                  {heroModeSwitcher}
                  {secondCarouselToggle}
                  {/* Drag & Drop GLB/GLTF Uploader */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOver(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) void handleUpload3DFile(file);
                    }}
                    className={`border-2 border-dashed bg-[#FFFFFF] p-7 text-center transition-colors ${
                      dragOver ? 'border-[#006570] bg-[#E8F2F3]' : 'border-[#B8C5C9]'
                    }`}
                  >
                    <Upload className="mx-auto h-7 w-7 text-[#006570]" />
                    <h3 className="mt-2 text-[15px] font-semibold text-[#333333]">
                      Загрузить свою 3D-модель (.GLB / .GLTF)
                    </h3>
                    <p className="mt-1 text-[12.5px] text-[#5C6669]">
                      Перетащите файл сюда или выберите с компьютера. Подходит экспорт из{' '}
                      <strong>Revit, ArchiCAD, Blender, 3ds Max, SketchUp</strong> (до 50 МБ).
                      Модель сохраняется в IndexedDB браузера и сразу отображается на главном экране.
                    </p>
                    <div className="mt-4">
                      <input
                        ref={modelInputRef}
                        type="file"
                        accept=".glb,.gltf"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void handleUpload3DFile(file);
                          e.target.value = '';
                        }}
                      />
                      <button
                        type="button"
                        disabled={uploadingModel}
                        onClick={() => modelInputRef.current?.click()}
                        className="inline-flex items-center gap-2 bg-[#006570] px-5 py-2.5 text-[13px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#00505A] disabled:opacity-50"
                      >
                        <Upload className="h-4 w-4" />
                        <span>{uploadingModel ? 'Загрузка…' : 'Выбрать .GLB / .GLTF файл'}</span>
                      </button>
                    </div>
                    {modelError && (
                      <p className="mt-3 text-[12px] font-medium text-[#B83624]">{modelError}</p>
                    )}
                  </div>

                  {/* Custom Uploaded Models List */}
                  <div>
                    <h4 className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5C6669]">
                      Загруженные модели ({cms.customModels.length})
                    </h4>
                    {cms.customModels.length === 0 ? (
                      <div className="border border-[#DCE3E6] bg-[#FFFFFF] px-4 py-5 text-[13px] text-[#5C6669]">
                        Пока нет загруженных файлов. Загрузите свой <strong>.glb</strong> или{' '}
                        <strong>.gltf</strong> — он появится в переключателе 3D-окна наравне со встроенными моделями EP.KZ.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {cms.customModels.map((cm) => {
                          const isDefault = cms.defaultModelId === cm.id;
                          return (
                            <div
                              key={cm.id}
                              className="border border-[#DCE3E6] bg-[#FFFFFF] p-4 space-y-3"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="grid flex-1 gap-2 sm:grid-cols-2">
                                  <div>
                                    <label className={labelCls}>Название на кнопке</label>
                                    <input
                                      type="text"
                                      value={cm.shortLabel}
                                      onChange={(e) =>
                                        updateCustomModel(cm.id, { shortLabel: e.target.value })
                                      }
                                      className={inputCls}
                                    />
                                  </div>
                                  <div>
                                    <label className={labelCls}>Полное название</label>
                                    <input
                                      type="text"
                                      value={cm.fullName}
                                      onChange={(e) =>
                                        updateCustomModel(cm.id, { fullName: e.target.value })
                                      }
                                      className={inputCls}
                                    />
                                  </div>
                                </div>
                                <span className="font-mono text-[10.5px] text-[#5C6669]">
                                  {cm.fileName} · {formatBytes(cm.fileSizeBytes)}
                                </span>
                              </div>

                              <div className="grid gap-3 pt-1 sm:grid-cols-3">
                                <label className="text-[12px] text-[#333333]">
                                  <span className="mb-1 flex justify-between font-mono text-[10.5px] text-[#5C6669]">
                                    <span>МАСШТАБ</span>
                                    <span>{cm.scale.toFixed(2)}×</span>
                                  </span>
                                  <input
                                    type="range"
                                    min={0.25}
                                    max={3}
                                    step={0.05}
                                    value={cm.scale}
                                    onChange={(e) =>
                                      updateCustomModel(cm.id, { scale: Number(e.target.value) })
                                    }
                                    className="w-full accent-[#006570]"
                                  />
                                </label>
                                <label className="text-[12px] text-[#333333]">
                                  <span className="mb-1 flex justify-between font-mono text-[10.5px] text-[#5C6669]">
                                    <span>ПОВОРОТ Y</span>
                                    <span>{cm.rotationYDeg}°</span>
                                  </span>
                                  <input
                                    type="range"
                                    min={0}
                                    max={360}
                                    step={5}
                                    value={cm.rotationYDeg}
                                    onChange={(e) =>
                                      updateCustomModel(cm.id, {
                                        rotationYDeg: Number(e.target.value),
                                      })
                                    }
                                    className="w-full accent-[#006570]"
                                  />
                                </label>
                                <label className="flex items-center gap-2 self-end pb-1 text-[12px] text-[#333333]">
                                  <input
                                    type="checkbox"
                                    checked={cm.showGround}
                                    onChange={(e) =>
                                      updateCustomModel(cm.id, { showGround: e.target.checked })
                                    }
                                    className="h-4 w-4 accent-[#006570]"
                                  />
                                  <span>Бетонный подиум</span>
                                </label>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 border-t border-[#F0F4F5] pt-3">
                                <button
                                  type="button"
                                  onClick={() => onJumpTo3DModel(cm.id)}
                                  className="inline-flex items-center gap-1.5 bg-[#006570] px-3 py-1.5 text-[12px] font-medium text-[#FFFFFF] hover:bg-[#00505A]"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                  <span>Показать на сайте</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDefaultModelId(cm.id);
                                    showToast(`«${cm.shortLabel}» выбрана основной 3D-моделью`);
                                  }}
                                  className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-[12px] font-medium ${
                                    isDefault
                                      ? 'border-[#006570] bg-[#E8F2F3] text-[#006570]'
                                      : 'border-[#DCE3E6] text-[#333333] hover:border-[#006570]'
                                  }`}
                                >
                                  <Star className="h-3.5 w-3.5" />
                                  <span>{isDefault ? 'Основная модель' : 'Сделать основной'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    void removeCustomModel(cm.id);
                                    showToast('Модель удалена');
                                  }}
                                  className="ml-auto inline-flex items-center gap-1 border border-[#DCE3E6] px-2.5 py-1.5 text-[12px] text-[#B83624] hover:border-[#B83624]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>Удалить</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Built-in Models List */}
                  <div>
                    <h4 className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5C6669]">
                      Встроенные архитектурные модели
                    </h4>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {(['ep00', 'ep01', 'ep05', 'ep03'] as const).map((key) => {
                        const cfg = MODEL_CONFIGS[key];
                        const isDefault = cms.defaultModelId === key;
                        return (
                          <div
                            key={key}
                            className="flex flex-col justify-between border border-[#DCE3E6] bg-[#FFFFFF] p-3.5"
                          >
                            <div>
                              <span className="font-mono text-[10px] font-semibold text-[#006570]">
                                {cfg.shortLabel}
                              </span>
                              <p className="mt-1 text-[12.5px] leading-[1.35] text-[#333333]">
                                {cfg.fullName}
                              </p>
                            </div>
                            <div className="mt-3 flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => onJumpTo3DModel(key)}
                                className="flex-1 bg-[#006570] px-2 py-1.5 text-[11px] font-medium text-[#FFFFFF] hover:bg-[#00505A]"
                              >
                                Открыть
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setDefaultModelId(key);
                                  showToast(`«${cfg.shortLabel}» — основная`);
                                }}
                                title="Сделать основной"
                                className={`border px-2 py-1.5 text-[11px] ${
                                  isDefault
                                    ? 'border-[#006570] bg-[#E8F2F3] text-[#006570]'
                                    : 'border-[#DCE3E6] text-[#5C6669] hover:border-[#006570]'
                                }`}
                              >
                                <Star className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* ===== TAB 2: HERO ===== */}
              {tab === 'hero' && (
                <div className="space-y-5">
                  {heroModeSwitcher}
                  {secondCarouselToggle}
                  <div className="border border-[#DCE3E6] bg-[#FFFFFF] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-[14px] font-semibold">Тексты главного экрана</h3>
                      <div className="inline-flex border border-[#DCE3E6]">
                        {(['RU', 'KZ', 'EN'] as SiteLang[]).map((l) => (
                          <button
                            key={l}
                            type="button"
                            onClick={() => setHeroEditLang(l)}
                            className={`px-3 py-1 font-mono text-[11px] font-medium ${
                              heroEditLang === l
                                ? 'bg-[#006570] text-[#FFFFFF]'
                                : 'text-[#5C6669] hover:text-[#333333]'
                            }`}
                          >
                            {l}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Заголовок строка 1</label>
                        <input
                          type="text"
                          value={cms.heroOverrides[heroEditLang].line1}
                          onChange={(e) => updateHero(heroEditLang, { line1: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Заголовок строка 2 (акцент)</label>
                        <input
                          type="text"
                          value={cms.heroOverrides[heroEditLang].line2}
                          onChange={(e) => updateHero(heroEditLang, { line2: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Подзаголовок строка 1</label>
                        <input
                          type="text"
                          value={cms.heroOverrides[heroEditLang].subtitleLine1}
                          onChange={(e) =>
                            updateHero(heroEditLang, { subtitleLine1: e.target.value })
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Подзаголовок строка 2</label>
                        <input
                          type="text"
                          value={cms.heroOverrides[heroEditLang].subtitleLine2}
                          onChange={(e) =>
                            updateHero(heroEditLang, { subtitleLine2: e.target.value })
                          }
                          className={inputCls}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Текст кнопки CTA</label>
                        <input
                          type="text"
                          value={cms.heroOverrides[heroEditLang].cta}
                          onChange={(e) => updateHero(heroEditLang, { cta: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border border-[#DCE3E6] bg-[#FFFFFF] p-5 space-y-3">
                    <h3 className="text-[14px] font-semibold">Реквизиты в карточке Hero</h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Номер лицензии</label>
                        <input
                          type="text"
                          value={cms.heroMeta.licenseCode}
                          onChange={(e) => updateHeroMeta({ licenseCode: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Подпись лицензии</label>
                        <input
                          type="text"
                          value={cms.heroMeta.licenseLabel}
                          onChange={(e) => updateHeroMeta({ licenseLabel: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Год основания</label>
                        <input
                          type="text"
                          value={cms.heroMeta.sinceTitle}
                          onChange={(e) => updateHeroMeta({ sinceTitle: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Город</label>
                        <input
                          type="text"
                          value={cms.heroMeta.sinceCity}
                          onChange={(e) => updateHeroMeta({ sinceCity: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border border-[#DCE3E6] bg-[#FFFFFF] p-5 space-y-3">
                    <h3 className="text-[14px] font-semibold">4 карточки преимуществ под Hero</h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {cms.credentialsBar.map((item, idx) => (
                        <div key={idx} className="space-y-1.5 border border-[#F0F4F5] p-3">
                          <input
                            type="text"
                            value={item.code}
                            onChange={(e) => {
                              const next = cms.credentialsBar.map((c, i) =>
                                i === idx ? { ...c, code: e.target.value } : c,
                              );
                              updateCredentialsBar(next);
                            }}
                            className={`${inputCls} font-mono text-[11px]`}
                          />
                          <input
                            type="text"
                            value={item.text}
                            onChange={(e) => {
                              const next = cms.credentialsBar.map((c, i) =>
                                i === idx ? { ...c, text: e.target.value } : c,
                              );
                              updateCredentialsBar(next);
                            }}
                            className={inputCls}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ===== TAB 3: PROJECTS & PHOTOS ===== */}
              {tab === 'projects' && (
                <div className="space-y-4">
                  {secondCarouselToggle}
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={selectedProject?.id ?? ''}
                      onChange={(e) => setSelectedProjectId(e.target.value)}
                      className="min-w-[220px] flex-1 border border-[#DCE3E6] bg-[#FFFFFF] px-3 py-2 text-[13px] text-[#333333] outline-none focus:border-[#006570]"
                    >
                      {cms.projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.code} · {p.title}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleAddProject}
                      className="inline-flex items-center gap-1.5 bg-[#006570] px-3.5 py-2 text-[12.5px] font-medium text-[#FFFFFF] hover:bg-[#00505A]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Добавить проект</span>
                    </button>
                    {selectedProject && (
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(selectedProject.id)}
                        className="inline-flex items-center gap-1 border border-[#DCE3E6] bg-[#FFFFFF] px-3 py-2 text-[12.5px] text-[#B83624] hover:border-[#B83624]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {selectedProject && (
                    <div className="space-y-4 border border-[#DCE3E6] bg-[#FFFFFF] p-5">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Название проекта</label>
                          <input
                            type="text"
                            value={selectedProject.title}
                            onChange={(e) => patchSelectedProject({ title: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Код</label>
                          <input
                            type="text"
                            value={selectedProject.code}
                            onChange={(e) => patchSelectedProject({ code: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Категория</label>
                          <select
                            value={selectedProject.category}
                            onChange={(e) =>
                              patchSelectedProject({
                                category: e.target.value as Exclude<ProjectCategory, 'Все'>,
                              })
                            }
                            className={inputCls}
                          >
                            {PROJECT_CATS.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Город</label>
                          <input
                            type="text"
                            value={selectedProject.city}
                            onChange={(e) => patchSelectedProject({ city: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Год</label>
                          <input
                            type="text"
                            value={selectedProject.year}
                            onChange={(e) => patchSelectedProject({ year: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Стадия</label>
                          <input
                            type="text"
                            value={selectedProject.stage}
                            onChange={(e) => patchSelectedProject({ stage: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Статус</label>
                          <input
                            type="text"
                            value={selectedProject.status}
                            onChange={(e) => patchSelectedProject({ status: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Краткое описание</label>
                          <textarea
                            rows={2}
                            value={selectedProject.summary}
                            onChange={(e) => patchSelectedProject({ summary: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Задача</label>
                          <textarea
                            rows={2}
                            value={selectedProject.task}
                            onChange={(e) => patchSelectedProject({ task: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Решение</label>
                          <textarea
                            rows={2}
                            value={selectedProject.solution}
                            onChange={(e) => patchSelectedProject({ solution: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                      </div>

                      {/* Photo Gallery Manager */}
                      <div className="border-t border-[#DCE3E6] pt-4">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5C6669]">
                            Фотографии альбома ({selectedProject.photos.length})
                          </h4>
                          <input
                            ref={photoInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) void handleUploadPhoto(file);
                              e.target.value = '';
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => photoInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 bg-[#006570] px-3 py-1.5 text-[12px] font-medium text-[#FFFFFF] hover:bg-[#00505A]"
                          >
                            <ImagePlus className="h-3.5 w-3.5" />
                            <span>Загрузить фото с ПК</span>
                          </button>
                        </div>

                        <div className="mb-3 flex gap-2">
                          <input
                            type="url"
                            value={photoUrlDraft}
                            onChange={(e) => setPhotoUrlDraft(e.target.value)}
                            placeholder="Или вставьте URL фотографии (https://...)"
                            className={inputCls}
                          />
                          <button
                            type="button"
                            onClick={handleAddPhotoUrl}
                            className="border border-[#006570] px-3 py-2 text-[12px] font-medium text-[#006570] hover:bg-[#006570] hover:text-[#FFFFFF]"
                          >
                            Добавить
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                          {selectedProject.photos.map((src, idx) => {
                            const isCover = selectedProject.image === src;
                            return (
                              <div
                                key={`${src.slice(0, 28)}-${idx}`}
                                className={`group relative overflow-hidden border bg-[#F0F4F5] ${
                                  isCover ? 'border-[#006570] ring-1 ring-[#006570]' : 'border-[#DCE3E6]'
                                }`}
                              >
                                <img
                                  src={src}
                                  alt={`Кадр ${idx + 1}`}
                                  className="aspect-[4/3] w-full object-cover"
                                />
                                <div className="flex items-center justify-between gap-1 bg-[#FFFFFF] px-1.5 py-1">
                                  <button
                                    type="button"
                                    onClick={() => patchSelectedProject({ image: src })}
                                    className={`font-mono text-[9.5px] ${
                                      isCover
                                        ? 'font-semibold text-[#006570]'
                                        : 'text-[#5C6669] hover:text-[#006570]'
                                    }`}
                                  >
                                    {isCover ? 'Обложка' : 'Сделать обл.'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (selectedProject.photos.length <= 1) {
                                        showToast('В альбоме должно остаться хотя бы 1 фото');
                                        return;
                                      }
                                      const nextPhotos = selectedProject.photos.filter(
                                        (_, i) => i !== idx,
                                      );
                                      patchSelectedProject({
                                        photos: nextPhotos,
                                        image: isCover ? nextPhotos[0] : selectedProject.image,
                                      });
                                    }}
                                    aria-label="Удалить фото"
                                    className="text-[#B83624] hover:opacity-75"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ===== TAB 4: SERVICES ===== */}
              {tab === 'services' && (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleAddService}
                      className="inline-flex items-center gap-1.5 bg-[#006570] px-3.5 py-2 text-[12.5px] font-medium text-[#FFFFFF] hover:bg-[#00505A]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Добавить услугу</span>
                    </button>
                  </div>

                  {cms.services.map((srv, idx) => (
                    <div
                      key={srv.id}
                      className="border border-[#DCE3E6] bg-[#FFFFFF] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-[#006570]">
                          Услуга {String(idx + 1).padStart(2, '0')}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (cms.services.length <= 1) return;
                            updateServices(cms.services.filter((s) => s.id !== srv.id));
                          }}
                          className="text-[#B83624] hover:opacity-75"
                          aria-label="Удалить услугу"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Название</label>
                          <input
                            type="text"
                            value={srv.title}
                            onChange={(e) =>
                              updateServices(
                                cms.services.map((s) =>
                                  s.id === srv.id ? { ...s, title: e.target.value } : s,
                                ),
                              )
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Срок</label>
                          <input
                            type="text"
                            value={srv.duration}
                            onChange={(e) =>
                              updateServices(
                                cms.services.map((s) =>
                                  s.id === srv.id ? { ...s, duration: e.target.value } : s,
                                ),
                              )
                            }
                            className={inputCls}
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className={labelCls}>Описание</label>
                          <textarea
                            rows={2}
                            value={srv.summary}
                            onChange={(e) =>
                              updateServices(
                                cms.services.map((s) =>
                                  s.id === srv.id ? { ...s, summary: e.target.value } : s,
                                ),
                              )
                            }
                            className={inputCls}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Что входит (каждый пункт с новой строки)</label>
                          <textarea
                            rows={2}
                            value={srv.deliverables.join('\n')}
                            onChange={(e) =>
                              updateServices(
                                cms.services.map((s) =>
                                  s.id === srv.id
                                    ? {
                                        ...s,
                                        deliverables: e.target.value
                                          .split('\n')
                                          .filter((line) => line.trim().length > 0),
                                      }
                                    : s,
                                ),
                              )
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Формат выдачи</label>
                          <input
                            type="text"
                            value={srv.format}
                            onChange={(e) =>
                              updateServices(
                                cms.services.map((s) =>
                                  s.id === srv.id ? { ...s, format: e.target.value } : s,
                                ),
                              )
                            }
                            className={inputCls}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ===== TAB 5: CONTACT ===== */}
              {tab === 'contact' && (
                <div className="border border-[#DCE3E6] bg-[#FFFFFF] p-5 space-y-3">
                  <h3 className="mb-1 text-[14px] font-semibold">Контакты и реквизиты</h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Юридическое название и БИН</label>
                      <input
                        type="text"
                        value={cms.contactInfo.legalName}
                        onChange={(e) => updateContact({ legalName: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Адрес</label>
                      <input
                        type="text"
                        value={cms.contactInfo.cities}
                        onChange={(e) => updateContact({ cities: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Телефоны (отображаемые)</label>
                      <input
                        type="text"
                        value={cms.contactInfo.phoneDisplay}
                        onChange={(e) => updateContact({ phoneDisplay: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Ссылка tel:</label>
                      <input
                        type="text"
                        value={cms.contactInfo.phoneHref}
                        onChange={(e) => updateContact({ phoneHref: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Email</label>
                      <input
                        type="email"
                        value={cms.contactInfo.email}
                        onChange={(e) => updateContact({ email: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>График работы</label>
                      <input
                        type="text"
                        value={cms.contactInfo.schedule}
                        onChange={(e) => updateContact({ schedule: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>WhatsApp URL</label>
                      <input
                        type="url"
                        value={cms.contactInfo.whatsappHref}
                        onChange={(e) => updateContact({ whatsappHref: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>2ГИС / Карта URL</label>
                      <input
                        type="url"
                        value={cms.contactInfo.mapHref}
                        onChange={(e) => updateContact({ mapHref: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ===== TAB 6: DESIGN & BACKUP ===== */}
              {tab === 'design' && (
                <div className="space-y-5">
                  <div className="border border-[#DCE3E6] bg-[#FFFFFF] p-5 space-y-4">
                    <h3 className="text-[14px] font-semibold">Фирменный акцентный цвет</h3>
                    <div className="flex flex-wrap gap-2">
                      {ACCENT_SWATCHES.map((sw) => (
                        <button
                          key={sw.hex}
                          type="button"
                          onClick={() => {
                            setAccentColor(sw.hex);
                            showToast(`Применён цвет: ${sw.label}`);
                          }}
                          className={`inline-flex items-center gap-2 border px-3 py-1.5 text-[12px] ${
                            cms.accentColor.toLowerCase() === sw.hex.toLowerCase()
                              ? 'border-[#333333] bg-[#F0F4F5] font-semibold'
                              : 'border-[#DCE3E6]'
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 border border-black/10"
                            style={{ backgroundColor: sw.hex }}
                          />
                          <span>{sw.label}</span>
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={cms.accentColor}
                        onChange={(e) => setAccentColor(e.target.value)}
                        className="h-9 w-12 cursor-pointer border border-[#DCE3E6] bg-transparent p-0.5"
                      />
                      <span className="font-mono text-[12px] text-[#5C6669]">
                        Текущий цвет: {cms.accentColor}
                      </span>
                    </div>
                  </div>

                  <div className="border border-[#DCE3E6] bg-[#FFFFFF] p-5 space-y-3">
                    <h3 className="text-[14px] font-semibold">Сменить PIN-код админ-панели</h3>
                    <div className="flex gap-2 max-w-[340px]">
                      <input
                        type="password"
                        value={newPinDraft}
                        onChange={(e) => setNewPinDraft(e.target.value)}
                        placeholder="Новый PIN (мин. 4 символа)"
                        className={inputCls}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newPinDraft.trim().length < 4) {
                            showToast('Минимум 4 символа');
                            return;
                          }
                          setAdminPin(newPinDraft.trim());
                          setNewPinDraft('');
                          showToast('PIN-код обновлён');
                        }}
                        className="bg-[#006570] px-4 py-2 text-[12.5px] font-medium text-[#FFFFFF] hover:bg-[#00505A]"
                      >
                        Сохранить
                      </button>
                    </div>
                  </div>

                  <div className="border border-[#DCE3E6] bg-[#FFFFFF] p-5 space-y-3">
                    <h3 className="text-[14px] font-semibold">Резервная копия и сброс</h3>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadBackup}
                        className="inline-flex items-center gap-1.5 border border-[#006570] bg-[#006570] px-4 py-2 text-[12.5px] font-medium text-[#FFFFFF] hover:bg-[#00505A]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Скачать бэкап JSON</span>
                      </button>

                      <input
                        ref={importInputRef}
                        type="file"
                        accept="application/json,.json"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void handleImportBackup(file);
                          e.target.value = '';
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => importInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 border border-[#DCE3E6] bg-[#FFFFFF] px-4 py-2 text-[12.5px] font-medium text-[#333333] hover:border-[#006570]"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Импортировать JSON</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (
                            window.confirm(
                              'Сбросить все изменения, тексты и загруженные 3D-модели к исходному состоянию?',
                            )
                          ) {
                            void resetAll().then(() => {
                              showToast('Сайт сброшен к исходным данным');
                            });
                          }
                        }}
                        className="inline-flex items-center gap-1.5 border border-[#DCE3E6] bg-[#FFFFFF] px-4 py-2 text-[12.5px] font-medium text-[#B83624] hover:border-[#B83624]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Сбросить к исходным</span>
                      </button>
                    </div>
                    <p className="text-[11.5px] text-[#5C6669]">
                      Все текстовые изменения и фото сохраняются локально в браузере (localStorage).
                      Бинарные 3D-модели (.glb / .gltf) хранятся в IndexedDB этого устройства.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
