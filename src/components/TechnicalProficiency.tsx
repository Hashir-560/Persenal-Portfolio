import { motion } from 'motion/react';
import { LEARNING_SKILLS, PRACTISED_SKILLS } from '../data/portfolio';

export function TechnicalProficiency() {
  return (
    <section
      id="skills"
      className="w-full px-5 md:px-16 py-16 flex flex-col space-y-8 relative scroll-mt-20"
      aria-labelledby="skills-heading"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-4"
      >
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2 h-2 bg-accent" />
            <span className="text-xs font-medium uppercase tracking-[0.25em] text-ink-secondary">
              CAPABILITIES
            </span>
          </div>
          <h2
            id="skills-heading"
            className="font-display text-4xl sm:text-[3.5rem] font-bold uppercase tracking-tight text-ink leading-[1.05]"
          >
            TECHNICAL PROFICIENCY
          </h2>
        </div>

        <div className="max-w-md text-[0.8125rem] text-ink-muted leading-relaxed">
          Clearly separating core web foundations practised in real projects from technologies
          currently being deepened.
        </div>
      </motion.div>

      {/* Dual Column Capabilities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* COLUMN A: PRACTISED / WORKED WITH */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="luxury-surface bg-surface-charcoal border border-ink/10 p-5 md:p-8 flex flex-col space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-ink/10">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-accent inline-block" />
              <span className="text-xs uppercase tracking-widest text-ink font-semibold">
                PRACTISED / WORKED WITH
              </span>
            </div>
            <span className="text-accent text-[11px] font-semibold uppercase tracking-wider">
              Active Core
            </span>
          </div>

          <ul className="space-y-2">
            {PRACTISED_SKILLS.map((skill, idx) => (
              <motion.li
                key={skill.name}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ x: 6 }}
                className="p-3.5 bg-surface-container flex items-center justify-between gap-3 group hover:bg-surface-container-high border border-ink/5 hover:border-accent/35 transition-all"
              >
                <span className="font-display text-base sm:text-lg text-ink-secondary font-medium group-hover:text-ink transition-colors">
                  {skill.name}
                </span>
                <span className="text-ink-muted uppercase tracking-wider text-[11px] font-medium whitespace-nowrap">
                  {skill.tag}
                </span>
              </motion.li>
            ))}
          </ul>
        </motion.div>

        {/* COLUMN B: LEARNING / DEVELOPING */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="luxury-surface bg-surface-charcoal border border-ink/10 p-5 md:p-8 flex flex-col space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-ink/10">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 border border-accent inline-block" />
              <span className="text-xs uppercase tracking-widest text-ink font-semibold">
                LEARNING / DEVELOPING
              </span>
            </div>
            <span className="text-ink-secondary text-[11px] font-semibold uppercase tracking-wider">
              In Progress
            </span>
          </div>

          <ul className="space-y-2">
            {LEARNING_SKILLS.map((skill, idx) => (
              <motion.li
                key={skill.name}
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ x: 6 }}
                className="p-3.5 bg-surface-container flex items-center justify-between gap-3 group hover:bg-surface-container-high border border-ink/5 hover:border-accent/35 transition-all"
              >
                <div className="flex flex-col min-w-0">
                  <span className="font-display text-base sm:text-lg text-ink-secondary font-medium group-hover:text-ink transition-colors">
                    {skill.name}
                  </span>
                  {skill.detail && (
                    <span className="text-[0.8125rem] text-ink-muted">{skill.detail}</span>
                  )}
                </div>
                <span className="text-ink-muted uppercase tracking-wider text-[11px] font-medium whitespace-nowrap shrink-0">
                  {skill.tag}
                </span>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
