(() => {
  if (!window.Motion || !window.IntersectionObserver || !Element.prototype.animate) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) return;

  const { animate, inView, stagger } = window.Motion;

  function reveal(elements, { distance = 8, duration = 0.5, delay = 0, opacity = 0.7 } = {}) {
    if (reducedMotion.matches) return;

    animate(elements, {
      opacity: [opacity, 1],
      transform: [`translateY(${distance}px)`, 'none'],
    }, { duration, delay, ease: 'easeOut' });
  }

  reveal('.hero-content', { distance: 3, duration: 0.55, opacity: 0.91 });

  inView('.stage', (stage) => {
    reveal(stage, { distance: 0, duration: 0.6, opacity: 0.82 });
  }, { amount: 0.25 });

  inView('.countdown', (countdown) => {
    reveal(countdown.querySelectorAll('.countdown-units:not([hidden]) .countdown-tile, .countdown-status:not([hidden])'), {
      distance: 7,
      duration: 0.42,
      delay: stagger(0.06),
    });
  }, { amount: 0.35 });

  inView('.venue-panel', (panel) => {
    panel.classList.add('is-visible');
    reveal(panel.querySelectorAll('.venue-info, .venue-map-frame'), {
      duration: 0.48,
      delay: stagger(0.09),
    });
  }, { amount: 0.25 });
})();
