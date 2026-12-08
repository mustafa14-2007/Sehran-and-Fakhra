(() => {
  if (location.protocol !== 'file:') {
    document.querySelectorAll('a[data-wedding-route]').forEach(link => {
      link.href = link.dataset.weddingRoute;
    });
  }

  const entry = document.querySelector('a[data-entry-redirect]');
  if (entry) location.replace(entry.href + location.search + location.hash);
})();
