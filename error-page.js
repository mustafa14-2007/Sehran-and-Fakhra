const voice = document.querySelector('audio[autoplay]');
const invitationTrigger = document.querySelector('.invitation-trigger');

invitationTrigger.addEventListener('click', () => {
  if (voice.ended) voice.currentTime = 0;
  if (voice.paused) voice.play().catch(() => {});
});
