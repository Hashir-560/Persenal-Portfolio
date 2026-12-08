import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ProjectEntry } from '../data/portfolio';
import { ThemeMode } from '../hooks/useTheme';
import { getSafeExternalUrl, getSafeImageSrc } from '../utils/url';

interface ProjectItemProps {
  project: ProjectEntry;
  theme: ThemeMode;
  onInspect: (project: ProjectEntry) => void;
}

export function ProjectItem({ project, theme, onInspect }: ProjectItemProps) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [project.previewImage]);

  const safeUrl = getSafeExternalUrl(project.url);
  const safeImageSrc = getSafeImageSrc(project.previewImage);

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -5 }}
      className="carousel-slide luxury-surface flex-none w-[90vw] md:w-[82vw] lg:w-[74vw] max-w-5xl bg-surface-charcoal border border-ink/10 hover:border-accent/45 p-4 md:p-8 group select-none"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Media Column (7 Cols) */}
        <div
          className={`lg:col-span-7 relative overflow-hidden bg-surface-container aspect-video border border-ink/10 ${
            project.layoutReversed ? 'lg:order-2' : ''
          }`}
        >
          {safeImageSrc && !imageFailed ? (
            <>
              <img
                src={safeImageSrc}
                alt={project.previewAlt}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className={`w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-105 filter pointer-events-none ${
                  theme === 'golden'
                    ? 'contrast-110 saturate-105 brightness-95'
                    : 'grayscale contrast-125'
                }`}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-scrim/60 via-transparent to-transparent pointer-events-none"
              />
              <div className="absolute top-4 left-4 bg-scrim/90 border border-ink/20 px-3 py-1 text-[11px] font-medium uppercase text-ink tracking-widest">
                {project.badgeTopLeft}
              </div>
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-surface-container to-surface-container-lowest text-center">
              <span className="text-xs font-medium uppercase tracking-[0.25em] text-accent mb-2">
                {project.categoryTag}
              </span>
              <div className="font-display text-2xl sm:text-[2rem] font-bold uppercase text-ink tracking-tight">
                {project.title}
              </div>
            </div>
          )}
        </div>

        {/* Meta Narrative (5 Cols) */}
        <div
          className={`lg:col-span-5 flex flex-col space-y-4 justify-between h-full py-1 ${
            project.layoutReversed ? 'lg:order-1' : ''
          }`}
        >
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs uppercase tracking-widest">
              <span className="font-medium text-ink-secondary">{project.categoryTag}</span>
              <span className="font-medium text-accent">{project.status}</span>
            </div>

            <h3 className="font-display text-2xl sm:text-[2rem] font-bold uppercase text-ink tracking-tight group-hover:text-accent transition-colors duration-300 leading-[1.15]">
              {project.title}
            </h3>

            <p className="text-[0.9375rem] text-ink-muted pt-1 leading-[1.6]">
              {project.description}
            </p>
          </div>

          {/* Stack List (Clean subtle chips) */}
          <div className="flex flex-wrap gap-2 pt-1">
            {project.technologies.map((tech, idx) => (
              <motion.span
                key={`${project.id}-tech-${idx}`}
                whileHover={{ y: -2 }}
                className="px-2.5 py-1 bg-surface-container border border-ink/10 text-ink-secondary hover:text-ink hover:border-accent/40 text-[11px] font-medium uppercase tracking-wider transition-colors"
              >
                {tech}
              </motion.span>
            ))}
          </div>

          {/* Call to Action (Read-Only Visitor Controls) */}
          <div className="pt-2 flex flex-wrap items-center gap-4">
            {safeUrl ? (
              <motion.a
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.97 }}
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-accent hover:text-ink border-b border-accent/40 hover:border-accent group/link transition-colors pb-1"
              >
                <span>VISIT PROJECT</span>
                <ArrowUpRight className="w-4 h-4 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
              </motion.a>
            ) : (
              <motion.button
                type="button"
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onInspect(project)}
                className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-accent hover:text-ink border-b border-accent/40 hover:border-accent group/link transition-colors pb-1"
              >
                <span>{project.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
