import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUp, Lock, Unlock } from 'lucide-react';
import { SITE_PROFILE } from '../data/portfolio';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface FooterProps {
  isAdminAuthenticated: boolean;
  onOpenAdmin: () => void;
}

export function Footer({ isAdminAuthenticated, onOpenAdmin }: FooterProps) {
  const reducedMotion = useReducedMotion();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 300);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleScrollControl = () => {
    if (isScrolled) {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    } else {
      document.getElementById('work')?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <motion.footer
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="fixed bottom-0 left-0 right-0 z-40 bg-canvas-ink/90 backdrop-blur-xl border-t border-ink/10 shadow-[var(--footer-shadow)] pointer-events-none transition-colors duration-500"
    >
      <div className="h-12 w-full px-5 md:px-16 flex items-center justify-between text-[11px] font-medium text-ink-muted uppercase tracking-wider pointer-events-auto">
        <div className="truncate">{SITE_PROFILE.location}</div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={handleScrollControl}
          className="hidden sm:flex items-center gap-1.5 text-ink-secondary hover:text-accent transition-colors"
          aria-label={isScrolled ? 'Back to top' : 'Explore selected work'}
        >
          {isScrolled ? (
            <>
              <ArrowUp className="w-3.5 h-3.5 text-accent" />
              <span>Back to Top</span>
            </>
          ) : (
            <>
              <ArrowDown className="w-3.5 h-3.5 text-accent" />
              <span>Explore Work</span>
            </>
          )}
        </motion.button>

        <button
          type="button"
          onClick={onOpenAdmin}
          className="inline-flex items-center gap-1.5 text-ink-muted hover:text-accent transition-colors whitespace-nowrap"
          aria-label="Open Admin Studio"
        >
          {isAdminAuthenticated ? (
            <Unlock className="w-3.5 h-3.5 text-accent" />
          ) : (
            <Lock className="w-3.5 h-3.5" />
          )}
          <span className={isAdminAuthenticated ? 'text-accent font-semibold' : ''}>
            {isAdminAuthenticated ? 'Admin Active' : 'Admin'}
          </span>
        </button>
      </div>
    </motion.footer>
  );
}
