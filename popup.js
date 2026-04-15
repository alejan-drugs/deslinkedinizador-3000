const keyInput = document.getElementById('key');
const modelSelect = document.getElementById('model');
const status = document.getElementById('status');

chrome.storage.local.get(['geminiApiKey', 'geminiModel'], (r) => {
  if (r.geminiApiKey) keyInput.value = r.geminiApiKey;
  if (r.geminiModel) modelSelect.value = r.geminiModel;
});

document.getElementById('save').addEventListener('click', () => {
  const key = keyInput.value.trim();
  const model = modelSelect.value;
  chrome.storage.local.set({ geminiApiKey: key, geminiModel: model }, () => {
    status.textContent = key ? 'Guardado.' : 'API key vacía.';
    status.className = key ? 'status ok' : 'status err';
  });
});
