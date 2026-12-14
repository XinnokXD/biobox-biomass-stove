import { initNavigation } from './i18n.js';

initNavigation('order');

const pkgSelect = document.getElementById('input-pkg');
const formSection = document.getElementById('order-form-section');
const form = document.getElementById('preorder-form');
const feedback = document.getElementById('form-feedback');

document.querySelectorAll('.select-tier-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tier = btn.dataset.tier;
    if (pkgSelect && tier) {
      pkgSelect.value = tier;
    }
    if (formSection) {
      formSection.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    feedback.classList.add('visible');
    form.reset();
  });
}
