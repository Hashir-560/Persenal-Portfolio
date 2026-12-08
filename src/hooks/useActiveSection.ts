import { useEffect, useState } from 'react';

export type SectionId = 'hero' | 'work' | 'about' | 'skills' | 'contact';

const SECTION_ORDER: SectionId[] = ['hero', 'work', 'about', 'skills', 'contact'];

export function useActiveSection(): SectionId {
  const [active, setActive] = useState<SectionId>('hero');

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;

    const visibleRatios = new Map<SectionId, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id as SectionId;
          if (SECTION_ORDER.includes(id)) {
            visibleRatios.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
          }
        });

        let bestSection: SectionId = 'hero';
        let bestRatio = -1;
        for (const id of SECTION_ORDER) {
          const ratio = visibleRatios.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestSection = id;
          }
        }

        if (bestRatio > 0) {
          setActive(bestSection);
        }
      },
      {
        rootMargin: '-20% 0px -35% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      },
    );

    SECTION_ORDER.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return active;
}
