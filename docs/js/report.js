'use strict';
/* =====================================================================
   report.js — навігація звітного документа
   • кнопки «Лабораторна робота №…» перемикають лабораторну
   • бічне меню перемикає розділ у «місці виведення інформації»
   • адреса сторінки зберігає розділ (#lab2-selectors), тож на
     будь-який розділ можна дати пряме посилання
   • блоки <script type="text/plain" data-code> перетворюються на код
   ===================================================================== */
(() => {
  // ---------- Посилання на репозиторії (однакові для всіх ЛР) ----------
  const USER = 'karpetsmyroslav-arch';
  const repo = (name) => `https://github.com/${USER}/${name}`;
  const live = (name) => `https://${USER}.github.io/${name}/`;
  const PROJECTS = [
    { title: 'Власний WEB-застосунок', name: 'IO-45_appWEB-KarpetsMyroslav-FIOT-2026' },
    { title: 'Звітний HTML-документ', name: 'IO-45_appRECORD-KarpetsMyroslav-FIOT-2026' },
    { title: 'Самостійні роботи', name: 'IO-45_appINDEPENDENT-KarpetsMyroslav-FIOT-2026' },
  ];

  const TASKS_PROJECT = { title: 'WEB-застосунок із завданнями (ЛР №4–№6)', name: 'LR_IO-45_Karpets' };
  const GALLERY_PROJECT = { title: 'Галерея та форма (ЛР №7)', name: 'IO-45_appGALLERY-KarpetsMyroslav-FIOT-2026' };
  const EXTRA_LINKS = { 'with-tasks': [TASKS_PROJECT], 'with-gallery': [GALLERY_PROJECT] };

  document.querySelectorAll('[data-links]').forEach((box) => {
    const list = [...PROJECTS, ...(EXTRA_LINKS[box.dataset.links] || [])];
    box.innerHTML = list.map(({ title, name }) => `
      <article>
        <h4>${title}</h4>
        <ul>
          <li><a href="${repo(name)}" target="_blank" rel="noopener">Репозиторій</a></li>
          <li><a href="${live(name)}" target="_blank" rel="noopener">Жива сторінка</a></li>
        </ul>
      </article>`).join('');
  });

  // ---------- Блоки коду ----------
  const dedent = (text) => {
    const lines = text.replace(/^\n+|\s+$/g, '').split('\n');
    const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    return lines.map((l) => l.slice(indent)).join('\n');
  };

  document.querySelectorAll('script[type="text/plain"][data-code]').forEach((source) => {
    const figure = document.createElement('div');
    figure.className = 'code';
    const lang = document.createElement('span');
    lang.className = 'code__lang';
    lang.textContent = source.dataset.code;
    const pre = document.createElement('pre');
    const code = document.createElement('code');
    // <\/script> у коді HTML екрановано, щоб не закрити сам блок <script type="text/plain">
    code.textContent = dedent(source.textContent).replaceAll('<\\/script>', '</script>');
    pre.append(code);
    figure.append(lang, pre);
    source.replaceWith(figure);
  });

  // ---------- Повний код файлів — з репозиторію WEB-застосунку ----------
  const RAW = `https://raw.githubusercontent.com/${USER}/${PROJECTS[0].name}/main/`;

  document.querySelectorAll('[data-fetch]').forEach(async (box) => {
    const code = box.querySelector('code');
    try {
      const response = await fetch(RAW + box.dataset.fetch, { cache: 'no-cache' });
      if (!response.ok) throw new Error(response.status);
      code.textContent = await response.text();
    } catch {
      code.textContent = `Не вдалося завантажити ${box.dataset.fetch}. Відкрийте файл за посиланням вище.`;
    }
  });

  // ---------- Навігація ----------
  const tabs = [...document.querySelectorAll('.lab-tabs [data-lab]')];
  const labs = [...document.querySelectorAll('.lab')];

  const showPanel = (panelId, { updateHash = true } = {}) => {
    const panel = document.getElementById(panelId);
    if (!panel || !panel.classList.contains('panel')) return false;
    const lab = panel.closest('.lab');

    labs.forEach((l) => { l.hidden = l !== lab; });
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.lab === lab.dataset.lab)));

    lab.querySelectorAll('.panel').forEach((p) => { p.hidden = p !== panel; });
    lab.querySelectorAll('.lab-menu [data-panel]').forEach((b) => {
      b.setAttribute('aria-current', String(b.dataset.panel === panelId));
    });

    if (updateHash) history.replaceState(null, '', `#${panelId}`);
    return true;
  };

  const firstPanelOf = (labNumber) => document.querySelector(`.lab[data-lab="${labNumber}"] .panel`).id;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      showPanel(firstPanelOf(tab.dataset.lab));
    });
  });

  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-panel]');
    if (!button) return;
    event.preventDefault();
    showPanel(button.dataset.panel);
    if (window.innerWidth <= 860) {
      document.querySelector('.lab:not([hidden]) .panel:not([hidden])')?.scrollIntoView({ block: 'start' });
    }
  });

  const fromHash = () => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!showPanel(id, { updateHash: false })) showPanel(firstPanelOf(1), { updateHash: false });
  };

  window.addEventListener('hashchange', fromHash);
  fromHash();

  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
