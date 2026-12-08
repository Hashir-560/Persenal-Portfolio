import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { SITE_PROFILE, SOCIAL_SLOTS } from '../data/portfolio';
import { getSafeExternalUrl } from '../utils/url';

export function Contact() {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const currentYear = new Date().getFullYear();

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Fallback: mailto link remains directly clickable
    }
  };

  return (
    <section
      id="contact"
      className="w-full bg-surface-charcoal/95 border-t border-ink/10 px-5 md:px-16 py-16 flex flex-col space-y-12 relative overflow-hidden scroll-mt-20 transition-colors duration-500"
      aria-labelledby="contact-heading"
    >
      {/* Giant Monolithic Headline */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden relative z-10"
      >
        <div className="flex items-center gap-2 mb-2">
          <span className="w-2 h-2 bg-accent" />
          <span className="text-xs font-medium uppercase tracking-[0.25em] text-ink-secondary">
            COLLABORATIONS &amp; INQUIRIES
          </span>
        </div>
        <h2
          id="contact-heading"
          className="font-display text-[13vw] sm:text-[11vw] lg:text-[9.5vw] font-extrabold uppercase leading-[0.85] tracking-[-0.04em] text-ink cursor-default"
        >
          LET&apos;S <span className="luxury-sheen-text">CONNECT.</span>
        </h2>
      </motion.div>

      {/* Contact Grid Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
        {/* Primary Channel: Direct Email */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ y: -4 }}
          className="lg:col-span-6 luxury-surface bg-surface-container border border-ink/10 hover:border-accent/45 p-6 md:p-8 flex flex-col space-y-6 justify-between group"
        >
          <div className="space-y-2">
            <span className="text-xs uppercase tracking-widest text-ink-secondary block font-medium">
              Email
            </span>
            <a
              href={`mailto:${SITE_PROFILE.email}`}
              className="font-display text-lg sm:text-2xl text-ink group-hover:text-accent transition-colors font-semibold break-all block"
            >
              {SITE_PROFILE.email}
            </a>
            <p className="text-[0.8125rem] text-ink-muted pt-1">
              {SITE_PROFILE.emailDescription}
            </p>
          </div>

          <div className="pt-2 flex items-center gap-6 flex-wrap">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={handleCopyEmail}
              className="px-4 py-2 bg-accent text-accent-contrast font-bold text-xs uppercase tracking-widest hover:opacity-90 transition-opacity"
            >
              {copiedEmail ? 'COPIED TO CLIPBOARD' : 'COPY ADDRESS'}
            </motion.button>
            <motion.a
              whileHover={{ x: 3 }}
              href={`mailto:${SITE_PROFILE.email}`}
              className="text-xs font-medium uppercase tracking-widest text-accent hover:text-ink transition-colors flex items-center gap-1 border-b border-accent/40 hover:border-accent pb-0.5"
            >
              <span>SEND EMAIL</span>
              <ArrowUpRight className="w-4 h-4 text-accent" />
            </motion.a>
          </div>
        </motion.div>

        {/* Secondary: Phone */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ y: -4 }}
          className="lg:col-span-6 luxury-surface bg-surface-container border border-ink/10 hover:border-accent/45 p-6 md:p-8 flex flex-col space-y-6 justify-between group"
        >
          <div className="space-y-2">
            <span className="text-xs uppercase tracking-widest text-ink-secondary block font-medium">
              Phone
            </span>
            <a
              href={`tel:${SITE_PROFILE.phone}`}
              className="font-display text-lg sm:text-2xl text-ink group-hover:text-accent transition-colors font-semibold tabular-nums block"
            >
              {SITE_PROFILE.phone}
            </a>
            <p className="text-[0.8125rem] text-ink-muted pt-1">
              {SITE_PROFILE.phoneDescription}
            </p>
          </div>

          <div className="pt-2">
            <span className="text-ink-secondary uppercase tracking-wider block text-xs font-medium">
              {SITE_PROFILE.workingHours}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Digital Presence Index */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="w-full bg-surface-container-high border border-ink/10 p-4 relative z-10"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-medium uppercase tracking-widest">
          {SOCIAL_SLOTS.map((slot) => {
            const safeSlotUrl = getSafeExternalUrl(slot.url);
            return (
              <motion.div
                key={slot.id}
                whileHover={{ x: 4 }}
                className="flex items-center justify-between gap-3 p-2.5 border border-ink/10 hover:border-accent/45 bg-surface-charcoal/50 transition-colors"
              >
                <span className="text-ink-dim">{slot.index}</span>
                {safeSlotUrl ? (
                  <a
                    href={safeSlotUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:text-ink transition-colors font-semibold inline-flex items-center gap-1"
                  >
                    <span>{slot.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className={slot.highlight ? 'text-accent font-semibold' : 'text-ink-muted'}>
                    {slot.placeholder}
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Colophon */}
      <div className="w-full flex flex-col md:flex-row items-center justify-between gap-2 pt-4 text-ink-dim text-xs font-medium uppercase tracking-wider pb-12 relative z-10">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-accent" />
          <span>
            {SITE_PROFILE.fullName} · {SITE_PROFILE.location}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span>ALL RIGHTS RESERVED</span>
          <span className="text-accent font-semibold tabular-nums">© {currentYear}</span>
        </div>
      </div>
    </section>
  );
}
