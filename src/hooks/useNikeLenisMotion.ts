import {useCallback, useEffect, useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function useNikeLenisMotion(triggerKey: string) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      return;
    }

    const scopeEl = document.getElementById('demo-workspace') || document.body;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-hero-enter]',
        {y: 16, opacity: 0},
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );

      const parallaxMedia = scopeEl.querySelectorAll('[data-hero-media]');
      parallaxMedia.forEach((el) => {
        gsap.fromTo(
          el,
          {scale: 1.04},
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      });

      const revealEls = scopeEl.querySelectorAll('[data-reveal]');
      revealEls.forEach((el) => {
        gsap.fromTo(
          el,
          {y: 14, opacity: 0},
          {
            y: 0,
            opacity: 1,
            duration: 0.48,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              once: true,
            },
          }
        );
      });

      const staggerGroups = scopeEl.querySelectorAll('[data-stagger-group]');
      staggerGroups.forEach((group) => {
        const items = group.querySelectorAll('[data-stagger-item]');
        if (!items.length) return;
        gsap.fromTo(
          items,
          {y: 12, opacity: 0},
          {
            y: 0,
            opacity: 1,
            duration: 0.42,
            stagger: 0.05,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: group,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });
    }, scopeEl);

    const refreshId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(refreshId);
      ctx.revert();
    };
  }, [triggerKey]);

  const scrollToId = useCallback((id: string) => {
    const cleanId = id.replace(/^#/, '');
    const target = document.getElementById(cleanId);
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {offset: -68, duration: 0.9});
    } else {
      target.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }, []);

  return {scrollToId};
}
