import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import { HERO_METRICS, HERO_ROLES, SITE_PROFILE } from '../data/portfolio';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { HeroTitleCarousel } from './HeroTitleCarousel';

export function Hero() {
  const reducedMotion = useReducedMotion();
  const [counterText, setCounterText] = useState(HERO_ROLES[0].counter);
  const [descText, setDescText] = useState(HERO_ROLES[0].descriptor);

  const words = SITE_PROFILE.heroIntroWords;
  const [typedCount, setTypedCount] = useState<number>(reducedMotion ? words.length : 0);
  const [latestIdx, setLatestIdx] = useState<number>(-1);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [isIdleCaret, setIsIdleCaret] = useState<boolean>(reducedMotion);
  const quoteRef = useRef<HTMLParagraphElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const hasTriggeredRef = useRef<boolean>(false);

  const handleRoleChange = useCallback((counter: string, descriptor: string) => {
    setCounterText(counter);
    setDescText(descriptor);
  }, []);

  const clearTypingTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const runWordByWordTyping = useCallback(() => {
    if (reducedMotion) {
      setTypedCount(words.length);
      setIsIdleCaret(true);
      setIsTyping(false);
      return;
    }

    clearTypingTimers();
    setIsTyping(true);
    setIsIdleCaret(false);
    setTypedCount(0);
    setLatestIdx(-1);

    let idx = 0;
    const typeNext = () => {
      if (idx < words.length) {
        const current = idx;
        setTypedCount(current + 1);
        setLatestIdx(current);
        idx++;
        const delay = Math.floor(Math.random() * 70) + 85;
        const t = window.setTimeout(typeNext, delay);
        timersRef.current.push(t);
      } else {
        const t1 = window.setTimeout(() => setLatestIdx(-1), 300);
        const t2 = window.setTimeout(() => {
          setIsIdleCaret(true);
          setIsTyping(false);
        }, 700);
        timersRef.current.push(t1, t2);
      }
    };

    const startTimer = window.setTimeout(typeNext, 200);
    timersRef.current.push(startTimer);
  }, [clearTypingTimers, reducedMotion, words.length]);

  useEffect(() => {
    if (reducedMotion) {
      setTypedCount(words.length);
      setIsIdleCaret(true);
      return;
    }

    const el = quoteRef.current;
    if (!el) return;

    const triggerOnce = () => {
      if (!hasTriggeredRef.current) {
        hasTriggeredRef.current = true;
        runWordByWordTyping();
      }
    };

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      triggerOnce();
    }

    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              triggerOnce();
              observer.disconnect();
            }
          }
        },
        { threshold: 0.2 },
      );
      observer.observe(el);
      return () => {
        observer.disconnect();
        clearTypingTimers();
      };
    }

    return () => clearTypingTimers();
  }, [clearTypingTimers, reducedMotion, runWordByWordTyping, words.length]);

  return (
    <>
      <section
        id="hero"
        className="relative w-full min-h-[calc(100vh-5rem)] flex flex-col justify-between px-5 md:px-16 py-8 lg:py-14 overflow-hidden"
        aria-label="Hero"
      >
        {/* Editorial Top Line */}
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-6"
        >
          <div className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.2em] text-ink-secondary">
            <span className="inline-block w-2 h-2 rounded-full bg-accent" />
            <span>{SITE_PROFILE.location}</span>
          </div>

          <motion.div
            key={counterText}
            initial={{ opacity: 0.5, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-2.5 uppercase tracking-widest text-ink text-xs font-medium px-3 py-1 bg-surface-charcoal/80 border border-ink/10 rounded-full w-fit"
          >
            <span className="tabular-nums text-accent font-semibold">{counterText}</span>
            <span className="text-ink-dim">·</span>
            <span className="text-ink-secondary">{descText}</span>
          </motion.div>
        </motion.div>

        {/* Monumental Rotating Title Stage */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeroTitleCarousel onRoleChange={handleRoleChange} />
        </motion.div>

        {/* Editorial Intro Statement + CTA */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="w-full pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end"
        >
          <div className="lg:col-span-9">
            <p
              ref={quoteRef}
              id="hero-quote"
              onClick={() => {
                if (!isTyping) runWordByWordTyping();
              }}
              title="Click to replay intro"
              className="font-display text-[1.3rem] sm:text-[1.85rem] lg:text-[2rem] text-ink font-medium tracking-tight leading-snug max-w-4xl cursor-default select-none"
            >
              “
              <span className="inline">
                {words.map((word, idx) => {
                  const isTyped = idx < typedCount;
                  const isLatest = idx === latestIdx;
                  const toneClass =
                    idx <= 4
                      ? 'text-ink font-semibold'
                      : idx >= 11
                        ? 'text-accent font-semibold'
                        : 'text-ink-muted';

                  return (
                    <span key={`${word}-${idx}`}>
                      <span
                        className={`quote-word-item ${toneClass} ${isTyped ? 'is-typed' : ''} ${
                          isLatest ? 'is-latest-typed' : ''
                        }`}
                      >
                        {word}
                      </span>
                      {idx < words.length - 1 ? ' ' : ''}
                    </span>
                  );
                })}
              </span>
              ”
              <span
                aria-hidden="true"
                className={`quote-typing-caret ${isIdleCaret ? 'is-idle' : ''}`}
              />
            </p>
          </div>

          <div className="lg:col-span-3 flex lg:justify-end items-center">
            <motion.a
              href="#work"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('work')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="group flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-contrast bg-accent hover:opacity-90 transition-all px-5 py-2.5 rounded-full whitespace-nowrap shadow-[0_8px_24px_-8px_rgba(var(--theme-glow-rgb),0.45)]"
            >
              <span>EXPLORE WORK</span>
              <ArrowDown className="w-4 h-4 text-accent-contrast group-hover:translate-y-0.5 transition-transform" />
            </motion.a>
          </div>
        </motion.div>
      </section>

      {/* Clean 4-Column Discipline Strip */}
      <section className="w-full bg-surface-charcoal/95 border-y border-ink/10 px-5 md:px-16 py-8 relative overflow-hidden transition-colors duration-500">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 relative z-10">
          {HERO_METRICS.map((metric, idx) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -3, x: 2 }}
              className="flex flex-col space-y-1 pl-3 border-l-2 border-accent/35 hover:border-accent transition-colors group"
            >
              <span className="text-xs uppercase tracking-widest font-medium text-ink-muted">
                {metric.label}
              </span>
              <span className="font-display text-xl font-semibold flex items-center gap-2 text-ink group-hover:text-accent transition-colors">
                {metric.value}
                {metric.liveDot && <span className="w-2 h-2 rounded-full bg-accent" />}
              </span>
              <span className="text-[13px] text-ink-muted">{metric.sub}</span>
            </motion.div>
          ))}
        </div>
      </section>
    </>
  );
}
