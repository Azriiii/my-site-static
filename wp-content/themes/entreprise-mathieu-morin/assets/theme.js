window.EMMIcons?.create();

const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');
const header = document.querySelector('.site-header');
let headerScrolled;

const updateHeader = () => {
  const scrolled = window.scrollY > 12;
  if (scrolled === headerScrolled) return;
  headerScrolled = scrolled;
  header?.classList.toggle('is-scrolled', scrolled);
};

window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

const setMenuOpen = (open) => {
  if (!menuButton || !nav) return;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  nav.classList.toggle('is-open', open);
};

menuButton?.addEventListener('click', () => {
  setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
});

nav?.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenuOpen(false);
});

document.addEventListener('click', (event) => {
  if (nav?.classList.contains('is-open') && !nav.contains(event.target) && !menuButton?.contains(event.target)) {
    setMenuOpen(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav?.classList.contains('is-open')) {
    setMenuOpen(false);
    menuButton?.focus();
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 1100) setMenuOpen(false);
});

document.querySelectorAll('[data-comparison]').forEach((comparison) => {
  const range = comparison.querySelector('.compare-range');
  const update = () => comparison.style.setProperty('--position', `${range.value}%`);
  range?.addEventListener('input', update);
  update();
});

const filterButtons = [...document.querySelectorAll('[data-project-filter]')];
const projects = [...document.querySelectorAll('[data-project-category]')];
const projectGrid = document.querySelector('.project-grid');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let filterTimer;
let selectedFilter = document.querySelector('[data-project-filter][aria-pressed="true"]')?.dataset.projectFilter;

const hydrateProject = (project) => {
  project.querySelectorAll('[data-srcset]').forEach((element) => {
    element.setAttribute('srcset', element.dataset.srcset);
    element.removeAttribute('data-srcset');
  });
  project.querySelectorAll('img[data-src]').forEach((image) => {
    image.src = image.dataset.src;
    image.removeAttribute('data-src');
  });
};

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.projectFilter;
    if (filter === selectedFilter) return;
    selectedFilter = filter;

    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    window.clearTimeout(filterTimer);
    projectGrid?.classList.add('is-switching');

    filterTimer = window.setTimeout(() => {
      projects.forEach((project) => {
        const active = project.dataset.projectCategory === filter;
        if (active) hydrateProject(project);
        project.hidden = !active;
      });
      window.requestAnimationFrame(() => projectGrid?.classList.remove('is-switching'));
    }, reducedMotion.matches ? 0 : 220);
  });
});

const quoteDialog = document.querySelector('#quote-dialog');
const quoteForm = quoteDialog?.querySelector('.jotform-embed');
const quoteSuccess = quoteDialog?.querySelector('[data-quote-success]');
let quoteOpener;

const loadJotform = () => {
  if (!quoteForm || quoteForm.dataset.loaded === 'true') return;
  quoteForm.dataset.loaded = 'true';

  const script = document.createElement('script');
  script.src = 'https://form.jotform.com/jsform/260704245234551';
  script.async = true;
  script.addEventListener('load', () => quoteForm.querySelector('.embed-status')?.remove());
  script.addEventListener('error', () => {
    const status = quoteForm.querySelector('.embed-status');
    if (status) {
      status.innerHTML = 'Le formulaire ne peut pas être chargé. <a href="tel:+15148136802">Appelez-nous au 514-813-6802</a>.';
    }
  });
  quoteForm.append(script);
};

loadJotform();

const closeQuoteDialog = () => {
  if (typeof quoteDialog?.close === 'function') quoteDialog.close();
  else quoteDialog?.removeAttribute('open');
};

document.querySelectorAll('[data-open-quote]').forEach((button) => {
  button.addEventListener('click', () => {
    quoteOpener = button;
    if (typeof quoteDialog?.showModal === 'function') quoteDialog.showModal();
    else quoteDialog?.setAttribute('open', '');
  });
});

document.querySelector('[data-close-quote]')?.addEventListener('click', closeQuoteDialog);
quoteDialog?.addEventListener('click', (event) => {
  if (event.target === quoteDialog) closeQuoteDialog();
});
quoteDialog?.addEventListener('close', () => quoteOpener?.focus());

window.addEventListener('message', (event) => {
  let hostname;
  try {
    hostname = new URL(event.origin).hostname;
  } catch {
    return;
  }

  const message = typeof event.data === 'string' ? event.data : event.data?.type || event.data?.action || '';
  const fromJotform = /(^|\.)jotform\.com$/i.test(hostname);
  const fromEmbeddedForm = [...(quoteDialog?.querySelectorAll('iframe') || [])]
    .some((frame) => frame.contentWindow === event.source);

  if (!fromJotform || !fromEmbeddedForm || !message.startsWith('submission-completed')) return;

  quoteForm?.setAttribute('hidden', '');
  quoteSuccess?.removeAttribute('hidden');
  quoteDialog?.classList.add('is-success');
  quoteSuccess?.focus();
});

const reviewsApp = document.querySelector('[class*="elfsight-app-"]');
const loadReviews = () => {
  if (!reviewsApp || document.querySelector('script[data-elfsight-platform]')) return;
  const script = document.createElement('script');
  script.src = 'https://elfsightcdn.com/platform.js';
  script.async = true;
  script.dataset.elfsightPlatform = '';
  document.head.append(script);
};

loadReviews();
