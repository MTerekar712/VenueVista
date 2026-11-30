import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Animate route container entrance with subtle fade + Y slide.
 * Returns a gsap.context() that the caller should revert() on unmount.
 */
export function animateRouteEntrance(containerEl) {
  if (!containerEl || prefersReducedMotion()) return null;
  return gsap.context(() => {
    gsap.fromTo(
      containerEl,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'transform,opacity' }
    );
  }, containerEl);
}

/**
 * Hero entrance timeline + subtle background parallax on scroll.
 */
export function animateHeroTimeline(scopeEl) {
  if (!scopeEl || prefersReducedMotion()) return null;
  return gsap.context(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.from('.gsap-hero-badge', { opacity: 0, y: 16, duration: 0.45 })
      .from('.gsap-hero-title', { opacity: 0, y: 24, duration: 0.6 }, '-=0.25')
      .from('.gsap-hero-subtitle', { opacity: 0, y: 18, duration: 0.5 }, '-=0.35')
      .from('.gsap-hero-search', { opacity: 0, y: 20, scale: 0.98, duration: 0.5 }, '-=0.3')
      .from('.gsap-hero-actions', { opacity: 0, y: 14, duration: 0.4 }, '-=0.25');

    const bgEl = scopeEl.querySelector('.gsap-hero-bg');
    if (bgEl) {
      gsap.to(bgEl, {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: scopeEl,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }
  }, scopeEl);
}

/**
 * Scroll-triggered section headings, CTA blocks, and staggered card grids.
 */
export function animateScrollReveals(scopeEl) {
  if (!scopeEl || prefersReducedMotion()) return null;
  return gsap.context(() => {
    gsap.utils.toArray('.gsap-reveal').forEach((el) => {
      gsap.from(el, {
        opacity: 0,
        y: 24,
        duration: 0.65,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
      });
    });

    gsap.utils.toArray('.gsap-stagger-grid').forEach((grid) => {
      const items = grid.querySelectorAll('.gsap-stagger-card');
      if (!items.length) return;
      gsap.from(items, {
        opacity: 0,
        y: 22,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: grid,
          start: 'top 85%',
          once: true,
        },
      });
    });
  }, scopeEl);
}

/**
 * Animate an integer counter element from 0 to targetValue when scrolled into view.
 */
export function animateCounterOnScroll(el, targetValue) {
  if (!el) return null;
  const numericTarget = Math.max(0, Number(targetValue) || 0);

  if (prefersReducedMotion() || numericTarget === 0) {
    el.textContent = numericTarget.toLocaleString('en-IN');
    return null;
  }

  return gsap.context(() => {
    const counter = { val: 0 };
    gsap.to(counter, {
      val: numericTarget,
      duration: 1.35,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        once: true,
      },
      onUpdate: () => {
        el.textContent = Math.round(counter.val).toLocaleString('en-IN');
      },
    });
  }, el);
}

/**
 * Stagger mobile navigation items when the drawer opens.
 */
export function animateMobileNavItems(drawerEl) {
  if (!drawerEl || prefersReducedMotion()) return null;
  return gsap.context(() => {
    const items = drawerEl.querySelectorAll('.mobile-nav-item');
    if (!items.length) return;
    gsap.fromTo(
      items,
      { opacity: 0, x: 18 },
      {
        opacity: 1,
        x: 0,
        duration: 0.28,
        stagger: 0.035,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      }
    );
  }, drawerEl);
}

/**
 * Animate AI Planner result cards / budget / checklist items on mount or update.
 */
export function animateAiResults(scopeEl) {
  if (!scopeEl || prefersReducedMotion()) return null;
  return gsap.context(() => {
    const items = scopeEl.querySelectorAll('.gsap-ai-item');
    if (!items.length) return;
    gsap.fromTo(
      items,
      { opacity: 0, y: 16 },
      {
        opacity: 1,
        y: 0,
        duration: 0.42,
        stagger: 0.07,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      }
    );
  }, scopeEl);
}

export { gsap, ScrollTrigger };
