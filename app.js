const contactForm = document.querySelector('#contact-form');
if (contactForm?.elements.phone && contactForm.elements.telegram) {
  const { phone, telegram } = contactForm.elements;
  phone.addEventListener('input', () => phone.setCustomValidity(''));
  contactForm.addEventListener('submit', event => {
    const number = phone.value.replace(/[\s().-]/g, '');
    if (/^\+[1-9]\d{7,14}$/.test(number) && (!number.startsWith('+7') || number.length === 12) || /^8\d{10}$/.test(number)) return;
    event.preventDefault();
    phone.setCustomValidity('Введите полный номер телефона.');
    phone.reportValidity();
  });
  contactForm.addEventListener('formdata', event => {
    const handle = telegram.value.trim();
    if (!handle || handle === telegram.defaultValue) event.formData.delete(telegram.name);
  });
  contactForm.addEventListener('submit', async event => {
    if (event.defaultPrevented) return;
    event.preventDefault();
    const button = contactForm.querySelector('[type="submit"]');
    const label = button.textContent;
    button.disabled = true;
    button.textContent = 'Отправляем…';
    const endpoint = contactForm.action.replace('formsubmit.co/', 'formsubmit.co/ajax/').replace('/ajax/ajax/', '/ajax/');
    try {
      const response = await fetch(endpoint, { method: 'POST', body: new FormData(contactForm), headers: { Accept: 'application/json' } });
      const result = await response.json();
      if (response.ok && String(result.success) === 'true') {
        location.href = 'thanks.html';
        return;
      }
    } catch {}
    button.disabled = false;
    button.textContent = label;
    contactForm.submit();
  });
}

const galleryButtons = document.querySelectorAll('[data-frames]');
const viewer = document.querySelector('#viewer');
const preview = viewer?.querySelector('img');
const paging = viewer?.querySelector('output');
const originalLink = viewer?.querySelector('.viewer-original a');
let trigger;
let frames = [];
let position = 0;
const neighborFrames = new Map();
function warmGalleryNeighbors() {
  const neighbors = new Set([-1, 1].map(step => frames[(position + step + frames.length) % frames.length]));
  for (const key of neighborFrames.keys()) {
    if (!neighbors.has(key)) neighborFrames.delete(key);
  }
  for (const name of neighbors) {
    if (name === frames[position] || neighborFrames.has(name)) continue;
    const image = new Image();
    image.fetchPriority = 'low';
    image.src = 'images/' + name + '-view.webp';
    image.decode().catch(() => {});
    neighborFrames.set(name, image);
  }
}
function showFrame(offset) {
  position = (position + offset + frames.length) % frames.length;
  preview.src = 'images/' + frames[position] + '-view.webp';
  if (originalLink) originalLink.href = 'images/' + frames[position] + '.jpg';
  preview.alt = trigger.getAttribute('aria-label').replace('Открыть ', '') + ', кадр ' + (position + 1);
  paging.textContent = (position + 1) + ' / ' + frames.length;
  warmGalleryNeighbors();
}
for (const button of galleryButtons) {
  button.addEventListener('click', () => {
    trigger = button;
    frames = button.dataset.frames.split(',');
    position = 0;
    showFrame(0);
    viewer.showModal();
  });
}
for (const button of document.querySelectorAll('#viewer [data-step]')) {
  button.addEventListener('click', () => showFrame(Number(button.dataset.step)));
}
viewer?.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showFrame(-1);
  if (event.key === 'ArrowRight') showFrame(1);
});
document.querySelector('#close')?.addEventListener('click', () => viewer.close());
viewer?.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
viewer?.addEventListener('close', () => {
  neighborFrames.clear();
  trigger?.focus();
});
for (const control of document.querySelectorAll('.comparison input')) {
  control.addEventListener('input', () => control.closest('figure').style.setProperty('--reveal', control.value + '%'));
}
const framesForHero = [...document.querySelectorAll('.hero-frames img')];
let heroFrame = 0;
if (framesForHero.length > 1) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  setInterval(() => {
    if (document.hidden || reducedMotion.matches) return;
    const next = (heroFrame + 1) % framesForHero.length;
    if (!framesForHero[next].complete || !framesForHero[next].naturalWidth) return;
    framesForHero[heroFrame].classList.remove('is-current');
    framesForHero[next].classList.add('is-current');
    heroFrame = next;
  }, 5000);
}

for (const figure of document.querySelectorAll('.comparison-draggable')) {
  const surface = figure.querySelector('div');
  const range = figure.querySelector('input');
  function moveDivider(event) {
    const bounds = surface.getBoundingClientRect();
    range.value = String(Math.round(100 * (event.clientX - bounds.left) / bounds.width));
    range.dispatchEvent(new Event('input'));
  }
  surface.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    surface.setPointerCapture(event.pointerId);
    moveDivider(event);
  });
  surface.addEventListener('pointermove', event => {
    if (surface.hasPointerCapture(event.pointerId)) moveDivider(event);
  });
}
