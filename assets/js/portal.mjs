import { filterMenu } from './search.mjs';
import { initializeTheme } from './theme.mjs';

const strings = JSON.parse(document.getElementById('portalStrings').textContent);
const home = document.querySelector('.sidebar-home');
initializeTheme(document, window, strings);
initializeLanguage();
initializeTaskListLabels();

function initializeTaskListLabels() {
  for (const item of document.querySelectorAll('main li.task-list-item')) {
    const checkbox = item.querySelector(':scope > input.task-list-item-checkbox');
    if (!checkbox || checkbox.labels?.length || checkbox.hasAttribute('aria-label') || checkbox.hasAttribute('aria-labelledby')) continue;
    const visibleContent = item.cloneNode(true);
    visibleContent.querySelector('input.task-list-item-checkbox')?.remove();
    visibleContent.querySelectorAll(':scope > ul, :scope > ol').forEach(list => list.remove());
    const label = visibleContent.textContent.replace(/\s+/g, ' ').trim();
    if (label) checkbox.setAttribute('aria-label', label);
  }
}

function initializeLanguage() {
  const selector = document.querySelector('.language-switch');
  const options = [...selector.querySelectorAll('a')];
  const markPreferred = language => {
    for (const option of options) {
      const preferred = option.dataset.language === language;
      option.toggleAttribute('data-preferred', preferred);
      option.setAttribute('aria-description', preferred ? selector.dataset.preferredLabel : '');
    }
  };

  try { markPreferred(localStorage.getItem('portal-language')); } catch { /* Armazenamento opcional. */ }
  for (const option of options) {
    option.addEventListener('click', () => {
      markPreferred(option.dataset.language);
      try { localStorage.setItem('portal-language', option.dataset.language); } catch { /* O link continua funcionando. */ }
    });
  }

  const fallback = new URLSearchParams(location.search).get('fallback');
  const notice = document.getElementById('languageFallback');
  const message = [...(notice?.children ?? [])].find(item => item.dataset.fallbackLanguage === fallback);
  if (message) {
    notice.hidden = false;
    message.hidden = false;
    home.href = message.querySelector('a').href;
    home.lang = message.lang;
    home.dataset.label = message.dataset.homeLabel;
    home.setAttribute('aria-label', home.dataset.label);
  }
}


const menu = document.querySelector('.sidebar-menu');
const search = document.getElementById('sidebarSearchInput');
const collapse = document.getElementById('sidebarCollapse');
const status = document.getElementById('searchStatus');
const groups = [...menu.querySelectorAll('details')];
let savedGroups;

function setCollapsed(collapsed) {
  document.body.classList.toggle('sidebar-collapsed', collapsed);
  collapse.setAttribute('aria-expanded', String(!collapsed));
  collapse.setAttribute('aria-label', collapsed ? strings.expand : strings.collapse);
  collapse.title = collapse.getAttribute('aria-label');
}
collapse.addEventListener('click', () => setCollapsed(!document.body.classList.contains('sidebar-collapsed')));
setCollapsed(matchMedia('(max-width: 900px)').matches);
const currentPath = location.pathname.replace(/index\.html$/, '');
for (const link of menu.querySelectorAll('a')) {
  if (new URL(link.href).pathname.replace(/index\.html$/, '') === currentPath) {
    link.classList.add('active');
    link.setAttribute('aria-current', 'page');
    let parent = link.closest('details');
    while (parent) {
      parent.classList.add('has-current-page');
      parent.open = true;
      parent = parent.parentElement.closest('details');
    }
  }
}
search.addEventListener('input', () => {
  if (search.value.trim() && !savedGroups) savedGroups = groups.map(g => g.open);
  const any = filterMenu(menu, search.value);
  status.textContent = search.value.trim() && !any ? strings.no_results : '';
  if (!search.value.trim() && savedGroups) {
    groups.forEach((g,i) => { g.open = savedGroups[i]; });
    savedGroups = undefined;
  }
});
search.addEventListener('keydown', event => {
  if (event.key === 'Escape') { search.value = ''; search.dispatchEvent(new Event('input')); }
});

const tooltip = document.createElement('div');
tooltip.className = 'dock-tooltip';
tooltip.id = 'dockTooltip';
tooltip.setAttribute('role', 'tooltip');
tooltip.hidden = true;
document.body.append(tooltip);
let tooltipTimer;
let tooltipOwner;
function hideTooltip() {
  clearTimeout(tooltipTimer);
  tooltip.hidden = true;
  tooltip.classList.remove('visible');
  tooltipOwner?.removeAttribute('aria-describedby');
  tooltipOwner = undefined;
}
function delayHide() { clearTimeout(tooltipTimer); tooltipTimer = setTimeout(hideTooltip, 200); }
for (const item of document.querySelectorAll('.dock-item')) {
  const url = new URL(item.href);
  const itemPath = url.pathname.replace(/index\.html$/, '');
  if (item === home) {
    if (currentPath === itemPath) {
      home.classList.add('active');
      home.setAttribute('aria-current', 'page');
    }
  } else if (url.origin === location.origin && currentPath.startsWith(itemPath)) item.classList.add('active');
  const show = () => {
    hideTooltip();
    tooltipOwner = item;
    tooltip.textContent = item.dataset.label;
    tooltip.lang = item.lang || document.documentElement.lang;
    tooltip.hidden = false;
    tooltip.classList.add('visible');
    item.setAttribute('aria-describedby', tooltip.id);
    const rect = item.getBoundingClientRect();
    const left = rect.right + 6;
    const tooltipWidth = tooltip.offsetWidth;
    tooltip.style.left = `${item === home && left + tooltipWidth > innerWidth ? rect.left - tooltipWidth - 6 : left}px`;
    tooltip.style.top = `${Math.max(24, Math.min(innerHeight - 24, rect.top + rect.height / 2))}px`;
  };
  item.addEventListener('mouseenter', show);
  item.addEventListener('focus', show);
  item.addEventListener('mouseleave', delayHide);
  item.addEventListener('blur', delayHide);
}
tooltip.addEventListener('mouseenter', () => clearTimeout(tooltipTimer));
tooltip.addEventListener('mouseleave', delayHide);
document.addEventListener('keydown', event => { if (event.key === 'Escape') hideTooltip(); });
window.addEventListener('scroll', hideTooltip, true);

for (const pre of document.querySelectorAll('main pre')) {
  const code = pre.querySelector('code');
  if (!code || code.classList.contains('language-mermaid')) continue;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-btn';
  button.textContent = '⧉';
  button.setAttribute('aria-label', strings.copy);
  button.title = strings.copy;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.classList.add('copied');
      button.setAttribute('aria-label', strings.copied);
    } catch {
      button.classList.add('copy-error');
      button.setAttribute('aria-label', strings.copy_error);
    }
    button.title = button.getAttribute('aria-label');
    setTimeout(() => { button.classList.remove('copied', 'copy-error'); button.setAttribute('aria-label', strings.copy); button.title = strings.copy; }, 1800);
  });
  const wrapper = document.createElement('div');
  wrapper.className = 'code-wrapper';
  pre.before(wrapper);
  wrapper.append(pre, button);
}

// Importação dinâmica não participa da inicialização dos controles locais.
if (document.querySelector('code.language-mermaid')) {
  import('./diagrams.mjs').then(module => module.startDiagrams(strings)).catch(() => {
    // O texto fonte dos diagramas permanece legível se o módulo local falhar.
  });
}
