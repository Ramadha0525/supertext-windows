const controls = {
  back: document.querySelector('[data-action="back"]'),
  forward: document.querySelector('[data-action="forward"]'),
  reload: document.querySelector('[data-action="reload"]')
};

document.querySelectorAll('[data-action]').forEach((button) => {
  const action = button.dataset.action;
  if (typeof window.supertextDesktop[action] === 'function') {
    button.addEventListener('click', () => window.supertextDesktop[action]());
  }
});

window.supertextDesktop.onState((state) => {
  controls.back.disabled = !state.canGoBack;
  controls.forward.disabled = !state.canGoForward;
  controls.reload.classList.toggle('is-loading', state.isLoading);
  document.querySelector('.loading-track').classList.toggle('is-loading', state.isLoading);
  document.querySelector('.connection').classList.toggle('is-loading', state.isLoading);
  document.querySelector('.connection').lastChild.textContent = state.isLoading ? ' Memuat' : ' Aman';
});
