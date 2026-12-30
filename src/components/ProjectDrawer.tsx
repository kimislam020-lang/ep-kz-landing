import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Image as ImageIcon,
  Layers,
  ScanLine,
  X,
} from 'lucide-react';
import { localizeProject, PROJECTS_I18N } from '../data/i18n';
import { ProjectItem, SiteLang } from '../data/siteContent';
import { BlueprintCompareSlider } from './BlueprintCompareSlider';
import { DroneAlbumViewer } from './DroneAlbumViewer';
import { FloorplanSchematic } from './FloorplanSchematic';
import { MagneticWrap } from '../motion/MagneticButton';

interface ProjectDrawerProps {
  lang: SiteLang;
  project: ProjectItem | null;
  initialPhotoIndex?: number;
  onClose: () => void;
  onDiscussProject: (category: string, title: string) => void;
}

type DrawerTab = 'photo' | 'xray' | 'plan';

export const ProjectDrawer: React.FC<ProjectDrawerProps> = ({
  lang,
  project: rawProject,
  initialPhotoIndex = 0,
  onClose,
  onDiscussProject,
}) => {
  const p = PROJECTS_I18N[lang];
  const d = p.drawer;
  const project = rawProject ? localizeProject(rawProject, lang) : null;
  const [viewMode, setViewMode] = useState<DrawerTab>('photo');
  const [activePhotoIndex, setActivePhotoIndex] = useState(initialPhotoIndex);

  useEffect(() => {
    setViewMode('photo');
    setActivePhotoIndex(initialPhotoIndex);
  }, [project?.id, initialPhotoIndex]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (viewMode === 'photo' && project.photos.length > 1) {
        if (e.key === 'ArrowRight') {
          setActivePhotoIndex((i) => (i + 1) % project.photos.length);
        } else if (e.key === 'ArrowLeft') {
          setActivePhotoIndex(
            (i) => (i - 1 + project.photos.length) % project.photos.length,
          );
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, viewMode, onClose]);

  if (!project) return null;

  const photos = project.photos.length > 0 ? project.photos : [project.image];
  const safeIndex = Math.min(activePhotoIndex, photos.length - 1);
  const currentPhoto = photos[safeIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-project-title"
    >
      <button
        type="button"
        aria-label={d.closeBackdropAria}
        onClick={onClose}
        className="animate-backdrop-fade absolute inset-0 cursor-default bg-[#333333]/55 backdrop-blur-[2px]"
      />

      <aside className="animate-drawer-enter relative z-10 flex h-full w-full max-w-[820px] flex-col overflow-y-auto bg-[#FFFFFF] text-[#333333] shadow-2xl">
        {/* Top bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[#DCE3E6] bg-[#FFFFFF]/96 px-4 py-3.5 backdrop-blur-sm sm:px-6 sm:py-4">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-xs text-[#5C6669] tabular-nums sm:gap-x-3">
            <span className="font-medium text-[#006570]">{project.code}</span>
            <span aria-hidden="true">/</span>
            <span className="truncate">{rawProject ? p.categoryLabels[rawProject.category] : project.category}</span>
            <span aria-hidden="true">/</span>
            <span>{project.year}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#DCE3E6] text-[#333333] transition-colors hover:border-[#006570] hover:bg-[#006570] hover:text-[#FFFFFF] active:scale-95"
            aria-label={d.closeAria}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* 3-Tab Architectural Viewer: Альбом / Рентген CAD / План-схема */}
        <div className="border-b border-[#DCE3E6] bg-[#F0F4F5]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE3E6] px-4 py-3 sm:px-6">
            <div
              className="inline-flex w-full border border-[#DCE3E6] bg-[#FFFFFF] sm:w-auto"
              role="tablist"
              aria-label={d.viewModeAria}
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'photo'}
                onClick={() => setViewMode('photo')}
                className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-colors sm:flex-initial sm:px-4 sm:text-[13px] ${
                  viewMode === 'photo'
                    ? 'bg-[#006570] text-[#FFFFFF]'
                    : 'text-[#5C6669] hover:text-[#333333]'
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{d.tabAlbum} ({photos.length})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'xray'}
                onClick={() => setViewMode('xray')}
                className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-colors sm:flex-initial sm:px-4 sm:text-[13px] ${
                  viewMode === 'xray'
                    ? 'bg-[#006570] text-[#FFFFFF]'
                    : 'text-[#5C6669] hover:text-[#333333]'
                }`}
              >
                <ScanLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{d.tabXray}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'plan'}
                onClick={() => setViewMode('plan')}
                className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-colors sm:flex-initial sm:px-4 sm:text-[13px] ${
                  viewMode === 'plan'
                    ? 'bg-[#006570] text-[#FFFFFF]'
                    : 'text-[#5C6669] hover:text-[#333333]'
                }`}
              >
                <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{d.tabPlan}</span>
              </button>
            </div>
            <span className="font-mono text-[12px] font-medium text-[#006570] tabular-nums">
              {String(safeIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
            </span>
          </div>

          {viewMode === 'photo' && (
            <DroneAlbumViewer
              lang={lang}
              photos={photos}
              altBase={project.title}
              activeIndex={safeIndex}
              onChangeIndex={setActivePhotoIndex}
              aspectClassName="aspect-[16/10]"
            />
          )}

          {viewMode === 'xray' && (
            <BlueprintCompareSlider
              lang={lang}
              src={currentPhoto}
              alt={project.title}
              code={project.code}
              stage={project.status}
              aspectClassName="aspect-[16/10]"
            />
          )}

          {viewMode === 'plan' && (
            <div className="aspect-[16/10] w-full">
              <FloorplanSchematic
                lang={lang}
                type={project.planType}
                code={project.code}
                area={project.stage}
              />
            </div>
          )}

          {viewMode !== 'plan' && photos.length > 1 && (
            <div className="grid grid-cols-3 gap-2 border-t border-[#DCE3E6] bg-[#FFFFFF] p-3 sm:grid-cols-6">
              {photos.map((src, idx) => {
                const active = idx === safeIndex;
                return (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    aria-label={`${d.showPhotoAriaPrefix} ${idx + 1}`}
                    aria-current={active ? 'true' : undefined}
                    className={`relative aspect-[16/10] overflow-hidden border-2 transition-all duration-200 ${
                      active
                        ? 'scale-[1.02] border-[#006570] opacity-100'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Project Details */}
        <div className="flex flex-1 flex-col gap-7 px-5 py-7 pb-[max(2rem,env(safe-area-inset-bottom))] sm:gap-8 sm:px-8 sm:py-8">
          <div>
            <h2
              id="drawer-project-title"
              className="break-words text-2xl font-semibold tracking-[-0.025em] text-[#333333] sm:text-3xl"
            >
              {project.title}
            </h2>
            <p className="mt-3 max-w-[58ch] text-[15px] leading-[1.6] text-[#5C6669]">
              {project.summary}
            </p>
          </div>

          <div className="border-y border-[#DCE3E6]">
            {project.specs.map((spec) => (
              <div
                key={spec.label}
                className="flex flex-col gap-0.5 border-b border-[#F0F4F5] py-3 last:border-b-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
              >
                <span className="text-[13.5px] text-[#5C6669] sm:text-[14px]">{spec.label}</span>
                <span className="text-left font-mono text-[13px] font-medium break-words text-[#333333] tabular-nums sm:text-right">
                  {spec.value}
                </span>
              </div>
            ))}
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="text-[15px] font-semibold text-[#333333]">{d.taskHeading}</h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#5C6669]">
                {project.task}
              </p>
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-[#333333]">
                {d.solutionHeading}
              </h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#5C6669]">
                {project.solution}
              </p>
            </div>
          </div>

          <div className="mt-auto border-t border-[#DCE3E6] pt-6">
            <MagneticWrap>
              <button
                type="button"
                onClick={() => onDiscussProject(rawProject?.category ?? project.category, project.title)}
                className="inline-flex w-full items-center justify-center gap-2 bg-[#006570] px-6 py-4 text-[15px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#00505A] active:scale-[0.98] sm:w-auto"
              >
                <span>{d.discussCta}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </MagneticWrap>
          </div>
        </div>
      </aside>
    </div>
  );
};
