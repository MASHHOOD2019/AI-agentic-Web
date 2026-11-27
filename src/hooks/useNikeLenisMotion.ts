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

    const ctx = gsap.context(() => {
      // Nike Editorial Hero settle (fast, clean, transform + opacity only)
      gsap.fromTo(
        '[data-hero-enter]',
        {y: 18, opacity: 0},
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );

      // Subtle scale settle on hero media inside overflow-clipped frame
      const parallaxMedia = document.querySelectorAll('[data-hero-media]');
      parallaxMedia.forEach((el) => {
        gsap.fromTo(
          el,
          {scale: 1.05},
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

      // Calm scroll-triggered section reveals
      const revealEls = document.querySelectorAll('[data-reveal]');
      revealEls.forEach((el) => {
        gsap.fromTo(
          el,
          {y: 16, opacity: 0},
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });

      // Staggered card grids
      const staggerGroups = document.querySelectorAll('[data-stagger-group]');
      staggerGroups.forEach((group) => {
        const items = group.querySelectorAll('[data-stagger-item]');
        if (!items.length) return;
        gsap.fromTo(
          items,
          {y: 14, opacity: 0},
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: group,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    });

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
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
