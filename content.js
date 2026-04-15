console.log('[Deslinkedinizador] content script cargado');

let overlay = null;
let lastSelectionRect = null;

document.addEventListener('contextmenu', () => {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
    lastSelectionRect = null;
    return;
  }
  try {
    lastSelectionRect = sel.getRangeAt(0).getBoundingClientRect();
  } catch {
    lastSelectionRect = null;
  }
}, true);

function ensureOverlay() {
  if (overlay && document.body.contains(overlay)) return overlay;

  overlay = document.createElement('div');
  overlay.className = 'desling-overlay';
  overlay.innerHTML = `
    <div class="desling-overlay-header">
      <span class="desling-overlay-title">Deslinkedinizador 3000</span>
      <button class="desling-overlay-close" type="button" aria-label="Cerrar">×</button>
    </div>
    <div class="desling-overlay-body">…</div>
  `;
  document.body.appendChild(overlay);

  overlay.querySelector('.desling-overlay-close').addEventListener('click', () => {
    overlay.style.display = 'none';
  });
  return overlay;
}

function positionOverlay(o) {
  const rect = lastSelectionRect;
  const margin = 8;

  if (!rect) {
    o.style.top = '';
    o.style.left = '';
    o.style.right = '20px';
    o.style.bottom = '20px';
    return;
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = o.offsetWidth || 300;
  const height = o.offsetHeight || 120;

  let left = rect.right + margin;
  if (left + width > vw - margin) {
    left = rect.left - width - margin;
    if (left < margin) left = Math.max(margin, vw - width - margin);
  }

  let top = rect.top;
  top = Math.max(margin, Math.min(top, vh - height - margin));

  o.style.right = '';
  o.style.bottom = '';
  o.style.left = left + 'px';
  o.style.top = top + 'px';
}

function setOverlay(text, { loading = false } = {}) {
  const o = ensureOverlay();
  const body = o.querySelector('.desling-overlay-body');
  body.classList.toggle('desling-loading', !!loading);
  body.textContent = text;
  o.style.display = 'block';
  positionOverlay(o);
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === 'desling-loading') {
    setOverlay('Deslinkedinizando…', { loading: true });
  } else if (msg?.type === 'desling-result') {
    setOverlay(msg.text);
  }
});
