import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { INTERESTS, SITE_PROFILE } from '../data/portfolio';
import { getSafeImageSrc } from '../utils/url';
import { HashirMonogram } from './HashirMonogram';

interface AboutProps {
  portraitUrl: string | null;
}

export function About({ portraitUrl }: AboutProps) {
  const [portraitFailed, setPortraitFailed] = useState(false);
  const activePortrait = getSafeImageSrc(portraitUrl || SITE_PROFILE.portraitUrl);
  const showPortraitImage = Boolean(activePortrait) && !portraitFailed;

  useEffect(() => {
    setPortraitFailed(false);
  }, [activePortrait]);

  return (
    <section
      id="about"
      className="w-full bg-surface-container-lowest px-5 md:px-16 py-16 relative overflow-hidden scroll-mt-20 border-y border-ink/10 transition-colors duration-500"
      aria-labelledby="about-heading"
    >
      <div className="w-full flex flex-col space-y-12 relative z-10">
        {/* Colossal Section Title */}
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden"
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 bg-accent" />
            <span className="text-xs font-medium uppercase tracking-[0.25em] text-ink-secondary">
              PROFILE
            </span>
          </div>
          <h2
            id="about-heading"
            className="font-display text-[11vw] sm:text-[9vw] lg:text-[7.5vw] font-extrabold uppercase leading-[0.9] tracking-tight text-ink"
          >
            {SITE_PROFILE.aboutHeadlinePrefix}{' '}
            <span className="luxury-sheen-text">{SITE_PROFILE.aboutHeadlineName}</span>
          </h2>
        </motion.div>

        {/* Two-Column Asymmetric Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-4">
          {/* Left Column: Academic Profile, Monogram & Owner Portrait */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4 }}
            className="lg:col-span-5 luxury-surface flex flex-col justify-between space-y-8 bg-surface-charcoal border border-ink/10 hover:border-accent/40 p-8 relative"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <motion.div
                  whileHover={{ rotate: 6, scale: 1.06 }}
                  transition={{ type: 'spring', stiffness: 320 }}
                >
                  <HashirMonogram className="w-12 h-12" />
                </motion.div>
                <span className="text-xs font-medium uppercase tracking-widest text-accent px-2.5 py-0.5 bg-accent/[0.06] border border-accent/25 rounded">
                  {SITE_PROFILE.locationShort}
                </span>
              </div>

              <div className="space-y-2 pt-1">
                <span className="text-xs uppercase tracking-widest text-ink-muted font-medium block">
                  ACADEMIC BACKGROUND
                </span>
                <p className="font-display text-xl text-ink font-semibold leading-snug">
                  {SITE_PROFILE.aboutRoleSummary}
                </p>
                <p className="text-[0.9375rem] text-ink-muted pt-1 leading-[1.6]">
                  {SITE_PROFILE.aboutBio}
                </p>
              </div>

              {/* Owner-configured Portrait */}
              {showPortraitImage && (
                <div className="border border-ink/15 bg-scrim/70 p-2 overflow-hidden">
                  <img
                    src={activePortrait!}
                    alt="Portrait of Hashir"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitFailed(true)}
                    className="w-full max-h-72 object-cover border border-accent/25"
                  />
                </div>
              )}
            </div>

            {/* Specialty Container */}
            <div className="bg-surface-container p-4 space-y-1.5 border border-ink/10">
              <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider">
                <span className="text-accent">{SITE_PROFILE.specialtyTitle}</span>
                <span className="text-ink-secondary">{SITE_PROFILE.specialtyTag}</span>
              </div>
              <p className="text-[0.8125rem] text-ink-muted leading-relaxed">
                {SITE_PROFILE.specialtyNote}
              </p>
            </div>
          </motion.div>

          {/* Right Column: Personal Philosophy & 01-04 Editorial Interests Index */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-3"
            >
              <span className="text-xs uppercase tracking-[0.25em] text-ink-muted font-medium block">
                {SITE_PROFILE.lifestyleKicker}
              </span>
              <h3 className="font-display text-2xl sm:text-[2rem] font-semibold text-ink leading-[1.2]">
                {SITE_PROFILE.lifestyleHeadline}
              </h3>
              <p className="text-lg text-ink-muted leading-[1.6]">
                {SITE_PROFILE.lifestyleSubhead}
              </p>
            </motion.div>

            <div className="flex flex-col space-y-3 pt-1">
              {INTERESTS.map((item, idx) => (
                <motion.div
                  key={item.index}
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ x: 6 }}
                  className="bg-surface-charcoal p-4 hover:bg-surface-container border border-ink/10 hover:border-accent/40 transition-all group"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-xs tracking-widest font-semibold tabular-nums text-accent">
                      {item.index}
                    </span>
                    <span className="font-display text-xl font-semibold text-ink-secondary group-hover:text-ink transition-colors uppercase">
                      {item.title}
                    </span>
                    <span className="text-xs uppercase tracking-wider text-ink-dim group-hover:text-ink-secondary transition-colors hidden sm:inline">
                      {item.tag}
                    </span>
                  </div>
                  <p className="mt-2 text-[0.8125rem] text-ink-muted">{item.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
