const cb = document.getElementById('on');
chrome.storage.local.get(['enabled'], r => cb.checked = r.enabled !== false);
cb.onchange = () => {
  chrome.storage.local.set({ enabled: cb.checked });
  chrome.tabs.query({}, tabs => {
    tabs.forEach(t => chrome.tabs.sendMessage(t.id, { action: 'toggle', enabled: cb.checked }));
  });
};
