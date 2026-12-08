import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Lock, MoveHorizontal } from 'lucide-react';
import { ProjectEntry } from '../data/portfolio';
import { ThemeMode } from '../hooks/useTheme';
import { getSafeExternalUrl } from '../utils/url';
import { ProjectItem } from './ProjectItem';

interface SelectedWorkProps {
  theme: ThemeMode;
  projects: ProjectEntry[];
  isAdminAuthenticated: boolean;
  onOpenAdmin: () => void;
}

export function SelectedWork({
  theme,
  projects,
  isAdminAuthenticated,
  onOpenAdmin,
}: SelectedWorkProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeModalProject, setActiveModalProject] = useState<ProjectEntry | null>(null);

  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollStartRef = useRef(0);

  const totalSlides = Math.max(1, projects.length);
  const safeIndex = Math.min(currentIndex, Math.max(0, projects.length - 1));
  const formattedCurrent = String(safeIndex + 1).padStart(2, '0');
  const formattedTotal = String(projects.length).padStart(2, '0');
  const progressPct = projects.length > 0 ? ((safeIndex + 1) / totalSlides) * 100 : 0;

  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, Math.max(0, projects.length - 1)));
  }, [projects.length]);

  const scrollToIndex = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const slides = track.querySelectorAll<HTMLElement>('.carousel-slide');
    const clamped = Math.max(0, Math.min(index, slides.length - 1));
    const slideEl = slides[clamped];
    if (slideEl) {
      const left = slideEl.offsetLeft - track.offsetLeft;
      track.scrollTo({ left, behavior: 'smooth' });
    }
    setCurrentIndex(clamped);
  }, []);

  const syncClosestSlide = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const slides = Array.from(track.querySelectorAll<HTMLElement>('.carousel-slide'));
    const scrollLeft = track.scrollLeft;
    let closest = 0;
    let minDiff = Infinity;
    slides.forEach((slide, idx) => {
      const diff = Math.abs(slide.offsetLeft - track.offsetLeft - scrollLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closest = idx;
      }
    });
    setCurrentIndex(closest);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let timer: number | undefined;
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(syncClosestSlide, 50);
    };

    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      track.removeEventListener('scroll', onScroll);
      window.clearTimeout(timer);
    };
  }, [syncClosestSlide]);

  useEffect(() => {
    if (!activeModalProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveModalProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModalProject]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;
    isDraggingRef.current = true;
    startXRef.current = e.pageX - track.offsetLeft;
    scrollStartRef.current = track.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !trackRef.current) return;
    e.preventDefault();
    const x = e.pageX - trackRef.current.offsetLeft;
    const walk = (x - startXRef.current) * 1.5;
    trackRef.current.scrollLeft = scrollStartRef.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    window.setTimeout(syncClosestSlide, 40);
  };

  return (
    <section
      id="work"
      className="w-full py-16 flex flex-col space-y-8 overflow-hidden relative scroll-mt-20"
      aria-labelledby="selected-work-heading"
    >
      {/* Section Header & Carousel Controls */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="w-full px-5 md:px-16 flex flex-col md:flex-row md:items-end justify-between gap-4 relative z-10"
      >
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2 h-2 bg-accent" />
            <span className="text-xs font-medium uppercase tracking-[0.25em] text-ink-secondary">
              PORTFOLIO ·{' '}
              <span className="text-accent tabular-nums">
                {formattedCurrent} / {formattedTotal}
              </span>
            </span>
          </div>
          <h2
            id="selected-work-heading"
            className="font-display text-4xl sm:text-[3.5rem] font-bold uppercase tracking-tight text-ink leading-[1.05]"
          >
            SELECTED WORK
          </h2>
        </div>

        <div className="flex flex-col md:items-end gap-2">
          <p className="text-[0.8125rem] text-ink-muted max-w-md md:text-right leading-relaxed">
            A curated collection of web applications, software builds, and AI-driven projects.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {isAdminAuthenticated && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                onClick={onOpenAdmin}
                className="flex items-center gap-1.5 px-4 py-2 bg-accent text-accent-contrast text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-opacity"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>MANAGE WORK</span>
              </motion.button>
            )}

            <div className="hidden sm:flex items-center gap-2 text-ink-dim uppercase tracking-widest text-[11px] mx-1">
              <MoveHorizontal className="w-3.5 h-3.5 text-accent" />
              <span>SWIPE OR DRAG</span>
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                aria-label="Previous Slide"
                disabled={safeIndex === 0}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => scrollToIndex(safeIndex - 1)}
                className="group flex items-center gap-1.5 px-4 py-2 bg-surface-charcoal border border-ink/15 hover:border-accent text-ink text-xs font-medium uppercase tracking-widest transition-all disabled:opacity-30 disabled:pointer-events-none"
              >
                <ArrowLeft className="w-4 h-4 text-accent group-hover:-translate-x-0.5 transition-transform" />
                <span>PREV</span>
              </motion.button>
              <motion.button
                type="button"
                aria-label="Next Slide"
                disabled={safeIndex >= projects.length - 1}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => scrollToIndex(safeIndex + 1)}
                className="group flex items-center gap-1.5 px-4 py-2 bg-surface-charcoal border border-ink/15 hover:border-accent text-ink text-xs font-medium uppercase tracking-widest transition-all disabled:opacity-30 disabled:pointer-events-none"
              >
                <span>NEXT</span>
                <ArrowRight className="w-4 h-4 text-accent group-hover:translate-x-0.5 transition-transform" />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Carousel Progress Track */}
      {projects.length > 0 && (
        <div className="w-full px-5 md:px-16 flex flex-wrap items-center justify-between gap-4 py-1 relative z-10">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-ink-muted">
            <span className="w-1.5 h-1.5 bg-accent inline-block" />
            <motion.span
              key={safeIndex}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25 }}
              className="text-ink font-medium"
            >
              {projects[safeIndex]?.title}
            </motion.span>
          </div>

          <div className="flex-1 min-w-[120px] max-w-xs md:max-w-md h-0.5 bg-ink/15 overflow-hidden relative rounded-full">
            <div
              className="absolute left-0 top-0 bottom-0 bg-accent transition-all duration-500 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-center gap-2 text-xs font-medium">
            {projects.map((project, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <motion.button
                  key={project.id}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => scrollToIndex(idx)}
                  className={`carousel-dot px-1.5 py-0.5 transition-colors tabular-nums ${
                    isSelected
                      ? 'text-accent font-semibold'
                      : 'text-ink-dim hover:text-ink-secondary'
                  }`}
                >
                  {project.index}
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* Horizontal Carousel Track */}
      <div className="w-full px-5 md:px-16 overflow-hidden relative z-10">
        {projects.length > 0 ? (
          <div
            ref={trackRef}
            tabIndex={0}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUpOrLeave}
            onMouseLeave={handleMouseUpOrLeave}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                scrollToIndex(safeIndex + 1);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                scrollToIndex(safeIndex - 1);
              }
            }}
            className="carousel-track flex gap-6 md:gap-10 overflow-x-auto no-scrollbar scroll-smooth cursor-grab active:cursor-grabbing pb-4"
            aria-label="Selected work project slides"
          >
            {projects.map((project) => (
              <ProjectItem
                key={project.id}
                project={project}
                theme={theme}
                onInspect={(item) => setActiveModalProject(item)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-surface-charcoal border border-ink/10 p-12 text-center text-sm text-ink-muted">
            No projects published yet.
          </div>
        )}
      </div>

      {/* Clean Project Overview Modal */}
      <AnimatePresence>
        {activeModalProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-scrim/90 backdrop-blur-md flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            onClick={() => setActiveModalProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="luxury-surface bg-surface-charcoal border border-accent/25 max-w-xl w-full p-6 sm:p-8 flex flex-col space-y-5 relative"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs uppercase text-accent tracking-widest font-semibold">
                  {activeModalProject.categoryTag} · {activeModalProject.status}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveModalProject(null)}
                  className="text-xs uppercase tracking-wider text-ink-muted hover:text-ink transition-colors"
                >
                  Close ✕
                </button>
              </div>

              <h3
                id="project-modal-title"
                className="font-display text-2xl uppercase font-bold text-ink"
              >
                {activeModalProject.title}
              </h3>

              <p className="text-[0.9375rem] text-ink-secondary leading-relaxed">
                {activeModalProject.description}
              </p>

              <div className="flex flex-wrap gap-2">
                {activeModalProject.technologies.map((tech, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 bg-surface-container border border-ink/10 text-ink-secondary text-xs uppercase tracking-wider"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {(() => {
                const safeModalUrl = getSafeExternalUrl(activeModalProject.url);
                return safeModalUrl ? (
                  <motion.a
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    href={safeModalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 bg-accent text-accent-contrast font-bold text-xs uppercase tracking-widest hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                  >
                    <span>OPEN LIVE PROJECT</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </motion.a>
                ) : (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveModalProject(null)}
                    className="w-full py-2.5 bg-accent text-accent-contrast font-bold text-xs uppercase tracking-widest hover:opacity-90 transition-opacity"
                  >
                    RETURN TO PORTFOLIO
                  </motion.button>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
