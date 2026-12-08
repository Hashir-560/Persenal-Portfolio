import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, User, X } from 'lucide-react';
import { SITE_PROFILE } from '../data/portfolio';
import { SectionId } from '../hooks/useActiveSection';
import { ThemeMode } from '../hooks/useTheme';
import { HashirMonogram } from './HashirMonogram';

interface NavigationProps {
  activeSection: SectionId;
  theme: ThemeMode;
  onSelectTheme: (theme: ThemeMode) => void;
}

const NAV_ITEMS: { id: Exclude<SectionId, 'hero'>; label: string }[] = [
  { id: 'work', label: '01. WORK' },
  { id: 'about', label: '02. ABOUT' },
  { id: 'skills', label: '03. SKILLS' },
  { id: 'contact', label: '04. CONTACT' },
];

export function Navigation({ activeSection, theme, onSelectTheme }: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 right-0 z-50 bg-canvas-ink/85 backdrop-blur-xl border-b border-ink/[0.1] shadow-[var(--bar-shadow)] transition-colors duration-500"
    >
      <div className="h-20 w-full px-5 md:px-16 flex items-center justify-between gap-4">
        {/* Left: Monogram & HASHIR */}
        <motion.a
          href="#hero"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('hero');
          }}
          className="flex items-center gap-4 shrink-0 group"
        >
          <HashirMonogram className="h-8 w-8 object-contain transition-transform duration-500 group-hover:rotate-3" />
          <span className="font-display text-[1.25rem] font-semibold uppercase tracking-wider text-ink flex items-center gap-1.5 group-hover:text-accent transition-colors">
            {SITE_PROFILE.monogram}
            <span className="w-1.5 h-1.5 bg-accent inline-block" aria-hidden="true" />
          </span>
        </motion.a>

        {/* Center Location / Availability (XL+) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="hidden xl:flex items-center gap-2.5 px-3.5 py-1.5 bg-ink/[0.03] border border-ink/10 rounded-full shrink-0"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" aria-hidden="true" />
          <span className="text-[11px] font-medium uppercase text-ink-secondary tracking-widest">
            {SITE_PROFILE.availabilityHeader}
          </span>
        </motion.div>

        {/* Right: Desktop Nav Links + Theme Switcher + Profile Icon */}
        <div className="flex items-center gap-4 lg:gap-7 shrink-0">
          <nav className="hidden md:flex items-center gap-6 lg:gap-8" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const isActive =
                activeSection === item.id || (activeSection === 'hero' && item.id === 'work');
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative text-xs uppercase tracking-[0.08em] pb-1 transition-colors whitespace-nowrap shrink-0 font-medium ${
                    isActive
                      ? 'text-ink hover:text-accent'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Theme Switcher: GOLD (Black & Golden) | B&W */}
          <div
            role="group"
            aria-label="Color theme switcher"
            className="hidden sm:inline-flex items-center border border-ink/15 bg-surface-charcoal/90 p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => onSelectTheme('golden')}
              aria-pressed={theme === 'golden'}
              className={`relative flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest whitespace-nowrap shrink-0 transition-colors ${
                theme === 'golden' ? 'text-accent-contrast' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {theme === 'golden' && (
                <motion.span
                  layoutId="nav-theme-active"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 bg-accent"
                />
              )}
              <span
                className="relative z-10 w-2 h-2 border border-current bg-[#F0C14B]"
                aria-hidden="true"
              />
              <span className="relative z-10">GOLD</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTheme('bw')}
              aria-pressed={theme === 'bw'}
              className={`relative flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest whitespace-nowrap shrink-0 transition-colors ${
                theme === 'bw' ? 'text-accent-contrast' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {theme === 'bw' && (
                <motion.span
                  layoutId="nav-theme-active"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 bg-accent"
                />
              )}
              <span
                className="relative z-10 w-2 h-2 border border-current bg-[#0C0D0E]"
                aria-hidden="true"
              />
              <span className="relative z-10">B&amp;W</span>
            </button>
          </div>

          <motion.a
            href="#about"
            whileHover={{ scale: 1.08, rotate: 6 }}
            whileTap={{ scale: 0.94 }}
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('about');
            }}
            aria-label="Jump to About profile"
            className="hidden sm:flex w-8 h-8 rounded-full bg-accent items-center justify-center hover:opacity-85 transition-opacity shrink-0"
          >
            <User className="w-4 h-4 text-accent-contrast stroke-[2.5]" />
          </motion.a>

          {/* Mobile Drawer Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 border border-ink/20 text-ink hover:border-accent transition-colors shrink-0"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden overflow-hidden border-t border-ink/10 bg-canvas-ink px-5 py-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] uppercase text-ink-secondary tracking-widest">
                {SITE_PROFILE.location}
              </span>

              {/* Mobile Theme Switcher */}
              <div
                role="group"
                aria-label="Mobile color theme switcher"
                className="inline-flex items-center border border-ink/20 bg-surface-charcoal p-0.5"
              >
                <button
                  type="button"
                  onClick={() => onSelectTheme('golden')}
                  aria-pressed={theme === 'golden'}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-widest transition-colors ${
                    theme === 'golden'
                      ? 'bg-accent text-accent-contrast'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <span className="w-2 h-2 border border-current bg-[#F0C14B]" aria-hidden="true" />
                  <span>GOLD</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectTheme('bw')}
                  aria-pressed={theme === 'bw'}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-widest transition-colors ${
                    theme === 'bw'
                      ? 'bg-accent text-accent-contrast'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <span className="w-2 h-2 border border-current bg-[#0C0D0E]" aria-hidden="true" />
                  <span>B&amp;W</span>
                </button>
              </div>
            </div>

            <nav className="flex flex-col divide-y divide-ink/10" aria-label="Mobile Navigation">
              {NAV_ITEMS.map((item, idx) => (
                <motion.a
                  key={item.id}
                  initial={{ x: -12, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`py-3 text-xs font-medium uppercase tracking-[0.1em] transition-colors ${
                    activeSection === item.id ? 'text-accent' : 'text-ink-muted'
                  }`}
                >
                  {item.label}
                </motion.a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
