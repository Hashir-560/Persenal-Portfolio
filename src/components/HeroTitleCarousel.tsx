import { useCallback, useEffect, useRef, useState } from 'react';
import { HERO_ROLES } from '../data/portfolio';
import { useReducedMotion } from '../hooks/useReducedMotion';

const CYCLE_DURATION = 5000;

interface HeroTitleCarouselProps {
  onRoleChange?: (counter: string, descriptor: string) => void;
}

export function HeroTitleCarousel({ onRoleChange }: HeroTitleCarouselProps) {
  const reducedMotion = useReducedMotion();
  const [currentStep, setCurrentStep] = useState(0);
  const [leavingStep, setLeavingStep] = useState<number | null>(null);
  const [cycleKey, setCycleKey] = useState(0);
  const [isPageHidden, setIsPageHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );

  const currentStepRef = useRef(0);
  const leavingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onVisibilityChange = () => setIsPageHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    return () => {
      if (leavingTimerRef.current !== null) {
        window.clearTimeout(leavingTimerRef.current);
      }
    };
  }, []);

  const goToStep = useCallback((nextIndex: number) => {
    const prev = currentStepRef.current;
    if (nextIndex === prev) return;

    currentStepRef.current = nextIndex;
    setCurrentStep(nextIndex);
    setLeavingStep(prev);
    setCycleKey((k) => k + 1);

    if (leavingTimerRef.current !== null) {
      window.clearTimeout(leavingTimerRef.current);
    }
    leavingTimerRef.current = window.setTimeout(() => {
      setLeavingStep((l) => (l === prev ? null : l));
      leavingTimerRef.current = null;
    }, 900);
  }, []);

  useEffect(() => {
    const role = HERO_ROLES[currentStep];
    onRoleChange?.(role.counter, role.descriptor);
  }, [currentStep, onRoleChange]);

  useEffect(() => {
    if (reducedMotion || isPageHidden) return;

    const timer = window.setInterval(() => {
      goToStep((currentStepRef.current + 1) % HERO_ROLES.length);
    }, CYCLE_DURATION);

    return () => {
      window.clearInterval(timer);
    };
  }, [reducedMotion, isPageHidden, goToStep]);

  return (
    <>
      {/* Monumental Dynamic Typography Stage */}
      <div className="relative w-full my-auto flex items-center justify-center min-h-[210px] sm:min-h-[280px] md:min-h-[320px] lg:min-h-[360px] select-none py-6 overflow-hidden border-y border-ink/10">
        {HERO_ROLES.map((role, idx) => {
          const isActive = idx === currentStep;
          const isLeaving = idx === leavingStep;

          return (
            <div
              key={role.index}
              aria-hidden={!isActive}
              className={`hero-title-panel absolute inset-0 w-full h-full flex flex-col justify-center px-1 sm:px-2 ${
                isActive ? 'is-active' : isLeaving ? 'is-leaving' : ''
              }`}
            >
              {/* Line 1 */}
              <div
                className={`overflow-hidden flex items-baseline justify-start ${
                  idx === 1 ? 'pl-[1vw] md:pl-[3vw]' : ''
                }`}
              >
                <span
                  className="font-display font-extrabold uppercase leading-[0.9] tracking-[-0.035em] text-ink transition-colors duration-500 max-w-full"
                  style={{
                    fontSize:
                      idx === 2
                        ? 'clamp(1.65rem, 6.2vw, 5.15rem)'
                        : 'clamp(1.85rem, 6.8vw, 5.65rem)',
                  }}
                >
                  {role.lineOnePrefix}
                  {role.lineOneAccent ? (
                    <>
                      {' '}
                      <span className="text-ink-muted">{role.lineOneAccent}</span>
                    </>
                  ) : null}
                </span>
              </div>

              {/* Line 2 */}
              <div
                className={`overflow-hidden flex items-baseline justify-end gap-3 sm:gap-4 pt-2 ${
                  idx === 1 ? 'pr-[1vw] md:pr-[3vw]' : ''
                }`}
              >
                <span
                  className={`font-display font-extrabold uppercase leading-[0.9] tracking-[-0.035em] transition-all duration-500 ${
                    idx === 2
                      ? 'luxury-sheen-text'
                      : idx === 1
                        ? 'text-ink-secondary hover:text-accent'
                        : 'text-ink-muted hover:text-ink'
                  }`}
                  style={{
                    fontSize:
                      idx === 2
                        ? 'clamp(1.65rem, 6.2vw, 5.15rem)'
                        : 'clamp(1.85rem, 6.8vw, 5.65rem)',
                  }}
                >
                  {role.lineTwoWord}
                  <sup className="text-accent text-[0.28em] ml-1.5 font-sans tracking-normal font-medium align-top">
                    {role.index}
                  </sup>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Minimal Role Controls */}
      <div className="w-full flex flex-wrap items-center justify-between gap-4 pt-3 pb-2">
        <span className="text-xs uppercase tracking-[0.2em] text-ink-muted font-medium">
          {HERO_ROLES[currentStep]?.descriptor}
        </span>

        {/* Manual Progress Controls (01, 02, 03) */}
        <div className="flex items-center gap-3.5" role="tablist" aria-label="Hero role switcher">
          {HERO_ROLES.map((role, idx) => {
            const isSelected = idx === currentStep;
            return (
              <button
                key={role.index}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => goToStep(idx)}
                className={`hero-cycle-btn group flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider transition-colors min-h-[32px] ${
                  isSelected ? 'text-ink' : 'text-ink-dim hover:text-ink'
                }`}
              >
                <span className="w-7 h-0.5 bg-ink/15 relative overflow-hidden inline-block rounded-full">
                  {isSelected && !reducedMotion && !isPageHidden ? (
                    <span
                      key={`${cycleKey}-${idx}`}
                      className="hero-cycle-meter absolute inset-0 bg-accent hero-timer-active"
                    />
                  ) : (
                    <span
                      className="hero-cycle-meter absolute inset-0 bg-accent transform origin-left"
                      style={{ transform: isSelected ? 'scaleX(1)' : 'scaleX(0)' }}
                    />
                  )}
                </span>
                <span
                  className={`step-num tabular-nums ${
                    isSelected ? 'text-accent font-semibold' : 'text-ink-dim group-hover:text-ink'
                  }`}
                >
                  {role.index}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
