const countdown = document.querySelector('.countdown');
const startsAt = Date.parse(document.querySelector('.event-date').dateTime);
const units = countdown.querySelector('.countdown-units');
const digits = units.querySelectorAll('.countdown-value');
const status = countdown.querySelector('.countdown-status');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let timer;

function updateCountdown() {
  const seconds = Math.ceil((startsAt - Date.now()) / 1000);

  if (seconds <= 0) {
    units.hidden = true;
    status.hidden = false;
    return false;
  }

  const values = [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];
  digits.forEach((digit, index) => {
    const value = String(values[index]).padStart(2, '0');
    const previous = digit.textContent;
    if (previous === value) return;

    digit.textContent = value;
    if (previous && !reducedMotion.matches) {
      window.Motion?.animate(digit, {
        opacity: [0.78, 1],
        transform: ['translateY(2px)', 'none'],
      }, { duration: 0.22, ease: 'easeOut' });
    }
  });
  return true;
}

function tick() {
  clearTimeout(timer);
  if (updateCountdown()) timer = setTimeout(tick, 1000 - Date.now() % 1000);
}

tick();
countdown.hidden = false;

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) tick();
});
