(() => {
  if (location.hash || window.scrollY !== 0) return;

  const opening = document.querySelector('.walima-opening');
  const art = opening.querySelector('.walima-opening-art');
  const copy = opening.querySelector('.walima-opening-copy');
  const aperture = art.querySelector('.walima-arch-aperture');
  const border = art.querySelector('.walima-arch-border');
  const trace = art.querySelector('.walima-arch-trace');
  const title = document.getElementById('couple-names');
  const cardSections = document.querySelectorAll('body > main, body > footer');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let viewportWidth;
  let viewportHeight;
  let progress = 0;

  function positionArch() {
    const restingWidth = Math.min(viewportWidth * 0.84, viewportHeight * 0.62, 440);
    const restingHeight = restingWidth * (460 / 360);
    const width = restingWidth + (viewportWidth * 2.35 - restingWidth) * progress;
    const height = restingHeight + (viewportHeight * 2.7 - restingHeight) * progress;
    const x = (viewportWidth - width) / 2;
    const y = (viewportHeight - height) / 2;
    const scaleX = width / 360;
    const transform = `translate(${x} ${y}) scale(${scaleX} ${height / 460})`;

    aperture.setAttribute('transform', transform);
    border.setAttribute('transform', transform);
    border.setAttribute('stroke-width', 1.75 / scaleX);
    aperture.setAttribute('opacity', Math.min(progress * 6, 1));
  }

  function resizeArch() {
    const { width, height } = art.getBoundingClientRect();
    viewportWidth = width;
    viewportHeight = height;
    positionArch();
  }

  function showCard() {
    opening.hidden = true;
    window.removeEventListener('resize', resizeArch);
    document.documentElement.classList.remove('walima-opening-active');
    cardSections.forEach(section => { section.inert = false; });
    title.focus({ preventScroll: true });
  }

  async function revealCard() {
    if (reducedMotion.matches || !window.Motion || !Element.prototype.animate) {
      showCard();
      return;
    }

    const { animate } = window.Motion;
    const animations = [
      animate(trace, { strokeDashoffset: [1, 0] }, { duration: 0.73, ease: 'easeInOut' }),
      animate(copy, { opacity: [1, 0] }, { delay: 0.47, duration: 0.24 }),
      animate(border, { opacity: [1, 0] }, { delay: 1.12, duration: 0.4 }),
      animate(0, 1, {
        delay: 0.62,
        duration: 0.98,
        ease: [0.38, 0, 0.23, 1],
        onUpdate(value) {
          progress = value;
          positionArch();
        },
      }),
    ];

    function cancelReveal() {
      animations.forEach(animation => animation.cancel());
      showCard();
    }

    reducedMotion.addEventListener('change', cancelReveal, { once: true });
    try {
      await Promise.all(animations);
      showCard();
    } catch {
      cancelReveal();
    } finally {
      reducedMotion.removeEventListener('change', cancelReveal);
    }
  }

  cardSections.forEach(section => { section.inert = true; });
  document.documentElement.classList.add('walima-opening-active');
  opening.hidden = false;
  resizeArch();
  window.addEventListener('resize', resizeArch);
  opening.addEventListener('click', revealCard, { once: true });
})();
