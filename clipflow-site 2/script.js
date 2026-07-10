const root = document.documentElement;
const toggle = document.querySelector('.theme-toggle');

function systemPrefersDark() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function applyTheme(theme) {
  const resolved = theme === 'system'
    ? (systemPrefersDark() ? 'dark' : 'light')
    : theme;

  root.dataset.theme = resolved;
  localStorage.setItem('clipflow-site-theme', theme);
}

const savedTheme = localStorage.getItem('clipflow-site-theme') || 'system';
applyTheme(savedTheme);

toggle?.addEventListener('click', () => {
  const current = root.dataset.theme;
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  const saved = localStorage.getItem('clipflow-site-theme') || 'system';
  if (saved === 'system') applyTheme('system');
});

const initialDemoClips = [
  { id: 1, type: 'text', content: 'npm run tauri build', pinned: true, time: 'Just now' },
  { id: 2, type: 'link', content: 'https://github.com/clipflow', pinned: false, time: '2 minutes ago' },
  { id: 3, type: 'text', content: 'A lightweight, local-first clipboard manager.', pinned: false, time: '5 minutes ago' },
  { id: 4, type: 'colour', content: '#5EEAD4', pinned: false, time: '8 minutes ago', colour: '#5EEAD4' },
  { id: 5, type: 'link', content: 'https://tauri.app', pinned: false, time: 'Yesterday' }
];

let demoClips = initialDemoClips.map((clip) => ({ ...clip }));
let demoFilter = 'all';
let demoQuery = '';

function iconForType(type) {
  if (type === 'link') return 'link-2';
  if (type === 'colour') return 'palette';
  return 'file-text';
}

function renderDemo() {
  const list = document.querySelector('#demo-list');
  const empty = document.querySelector('#demo-empty');
  if (!list || !empty) return;

  const filtered = demoClips
    .filter((clip) => {
      const matchesFilter =
        demoFilter === 'all' ||
        demoFilter === clip.type ||
        (demoFilter === 'pinned' && clip.pinned);

      return matchesFilter &&
        clip.content.toLowerCase().includes(demoQuery.toLowerCase());
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  list.innerHTML = filtered.map((clip) => `
    <article class="demo-clip">
      <span class="demo-clip-icon">
        <i data-lucide="${iconForType(clip.type)}"></i>
      </span>
      <div class="demo-clip-text">
        <strong>${escapeHtml(clip.content)}</strong>
        <small>${clip.pinned ? 'Pinned' : labelForType(clip.type)} · ${clip.time}</small>
        ${clip.colour ? `<div class="demo-swatch" style="background:${clip.colour}"></div>` : ''}
      </div>
      <div class="demo-clip-actions">
        <button type="button" class="${clip.pinned ? 'is-pinned' : ''}" data-pin="${clip.id}" aria-label="${clip.pinned ? 'Unpin' : 'Pin'} clip">
          <i data-lucide="pin"></i>
        </button>
        <button type="button" data-delete="${clip.id}" aria-label="Delete clip">
          <i data-lucide="trash-2"></i>
        </button>
      </div>
    </article>
  `).join('');

  empty.hidden = filtered.length !== 0;
  list.hidden = filtered.length === 0;

  window.lucide?.createIcons({
    attrs: { 'aria-hidden': 'true' },
    strokeWidth: 1.9
  });

  list.querySelectorAll('[data-pin]').forEach((button) => {
    button.addEventListener('click', () => {
      const clip = demoClips.find((item) => item.id === Number(button.dataset.pin));
      if (clip) clip.pinned = !clip.pinned;
      renderDemo();
    });
  });

  list.querySelectorAll('[data-delete]').forEach((button) => {
    button.addEventListener('click', () => {
      demoClips = demoClips.filter((item) => item.id !== Number(button.dataset.delete));
      renderDemo();
    });
  });
}

function labelForType(type) {
  if (type === 'link') return 'Link';
  if (type === 'colour') return 'Colour';
  return 'Text';
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

document.addEventListener('DOMContentLoaded', () => {
  window.lucide?.createIcons({
    attrs: { 'aria-hidden': 'true' },
    strokeWidth: 1.9
  });

  document.querySelectorAll('[data-demo-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      demoFilter = button.dataset.demoFilter;
      document.querySelectorAll('[data-demo-filter]').forEach((item) => {
        item.classList.toggle('active', item === button);
      });
      renderDemo();
    });
  });

  document.querySelector('#demo-search')?.addEventListener('input', (event) => {
    demoQuery = event.target.value;
    renderDemo();
  });

  document.querySelector('#demo-reset')?.addEventListener('click', () => {
    demoClips = initialDemoClips.map((clip) => ({ ...clip }));
    demoFilter = 'all';
    demoQuery = '';

    const search = document.querySelector('#demo-search');
    if (search) search.value = '';

    document.querySelectorAll('[data-demo-filter]').forEach((button) => {
      button.classList.toggle('active', button.dataset.demoFilter === 'all');
    });

    renderDemo();
  });

  renderDemo();
});
