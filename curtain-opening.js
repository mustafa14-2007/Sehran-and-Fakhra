(() => {
  if (!window.Motion || location.hash || window.scrollY !== 0) return;

  const { animate, stagger } = window.Motion;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const curtain = document.querySelector('.opening-curtain');
  const fabric = curtain.querySelector('.curtain-fabric');
  const message = curtain.querySelector('.curtain-message');
  const outline = fabric.querySelector('#curtain-outline');
  const folds = fabric.querySelector('#curtain-folds');
  const title = document.getElementById('couple-names');
  const cardSections = document.querySelectorAll('body > main, body > footer');
  const details = document.querySelectorAll('.couple, .parentage, .event-actions');
  const foldColors = getComputedStyle(curtain)
    .getPropertyValue('--curtain-fold-colors').trim().split(/\s+/);
  const bands = Array.from({ length: 7 * foldColors.length }, (_, index) => {
    const band = document.createElementNS(fabric.namespaceURI, 'path');
    band.setAttribute('fill', foldColors[index % foldColors.length]);
    folds.append(band);
    return band;
  });

  function stripPath(outer, inner) {
    return `M${outer[0]},-1
      C${outer[1]},174 ${outer[2]},445 ${outer[3]},575
      C${outer[4]},710 ${outer[5]},884 ${outer[6]},1001
      L${inner[6]},1001
      C${inner[5]},884 ${inner[4]},710 ${inner[3]},575
      C${inner[2]},445 ${inner[1]},174 ${inner[0]},-1 Z`;
  }

  function gatherFabric(progress) {
    // The waist gathers first. The upper folds and hem follow the pull.
    const rail = 1 - 0.67 * progress ** 2;
    const waist = 1 - 0.93 * progress;
    const hem = 1 - 0.74 * progress * (0.65 + 0.35 * progress);
    const widths = [rail, rail - 0.1 * progress, waist, waist, waist, hem + 0.06 * progress, hem];
    const edges = Array.from({ length: bands.length + 1 }, (_, index) =>
      widths.map(width => (600 * width * index / bands.length).toFixed(1)));

    outline.setAttribute('d', stripPath(edges.at(-1), edges[0]));
    bands.forEach((band, index) => band.setAttribute('d', stripPath(edges[index + 1], edges[index])));
  }

  function showCard() {
    curtain.hidden = true;
    document.documentElement.classList.remove('curtain-closed');
    cardSections.forEach(section => { section.inert = false; });
    title.focus({ preventScroll: true });
  }

  async function openCurtain() {
    if (reducedMotion.matches || !Element.prototype.animate) {
      showCard();
      return;
    }

    const duration = 1.65;
    const animations = [
      animate(message, { opacity: [1, 0] }, { duration: 0.24 }),
      animate(0, 1, { duration, ease: [0.45, 0, 0.22, 1], onUpdate: gatherFabric }),
      animate(fabric, { opacity: [1, 1, 0] }, { duration, times: [0, 0.71, 1], ease: 'linear' }),
      animate(details, { opacity: [0, 1], transform: ['translateY(6px)', 'none'] }, {
        duration: 0.44,
        delay: stagger(0.07, { startDelay: 1.08 }),
        ease: 'easeOut',
      }),
    ];

    function cancelOpening() {
      animations.forEach(animation => animation.cancel());
      showCard();
    }

    reducedMotion.addEventListener('change', cancelOpening, { once: true });
    try {
      await Promise.all(animations);
      showCard();
    } catch {
      cancelOpening();
    } finally {
      reducedMotion.removeEventListener('change', cancelOpening);
    }
  }

  gatherFabric(0);
  cardSections.forEach(section => { section.inert = true; });
  document.documentElement.classList.add('curtain-closed');
  curtain.hidden = false;
  curtain.addEventListener('click', openCurtain, { once: true });
})();
