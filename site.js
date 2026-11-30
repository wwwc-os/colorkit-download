const toast = document.querySelector('#notification');
const copyDialog = document.querySelector('#copy-dialog');
const copyValue = document.querySelector('#copy-value');
let toastTimer;

function notify(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2500);
}

async function copyText(value, message) {
  try {
    await navigator.clipboard.writeText(value);
    notify(message);
  } catch {
    copyValue.value = value;
    copyDialog.showModal();
    copyValue.focus();
    copyValue.select();
  }
}

const shareDialog = document.querySelector('#share-dialog');
const shareUrl = document.querySelector('#share-url');
const shareFeedback = document.querySelector('#share-feedback');
for (const shareButton of document.querySelectorAll('[data-open-share]')) {
  if (typeof shareDialog.showModal !== 'function') break;
  shareButton.hidden = false;
  shareButton.addEventListener('click', () => {
    shareFeedback.textContent = '';
    shareDialog.showModal();
  });
}

async function copyShareLink() {
  try {
    await navigator.clipboard.writeText(shareUrl.value);
    shareFeedback.textContent = '已复制下载页链接';
  } catch {
    shareUrl.focus();
    shareUrl.select();
    shareFeedback.textContent = '链接已选中，可手动复制。';
  }
}
document.querySelector('#copy-share-link').addEventListener('click', copyShareLink);
const nativeShare = document.querySelector('#native-share');
if (typeof navigator.share === 'function') {
  nativeShare.hidden = false;
  nativeShare.addEventListener('click', async () => {
    try {
      await navigator.share({ title: 'ColorKit｜色彩实验室', url: shareUrl.value });
    } catch (error) {
      if (error.name !== 'AbortError') await copyShareLink();
    }
  });
}

const checksumButton = document.querySelector('#copy-checksum');
checksumButton.hidden = false;
checksumButton.addEventListener('click', () => {
  const checksum = document.querySelector('#apk-checksum').textContent.trim();
  copyText(checksum, '已复制 SHA-256 校验值');
});

const tabs = [...document.querySelectorAll('.feature-tabs [role="tab"]')];
function activateTab(selected) {
  for (const tab of tabs) {
    const active = tab === selected;
    tab.tabIndex = active ? 0 : -1;
    tab.setAttribute('aria-selected', String(active));
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  }
}
for (const tab of tabs) {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', (event) => {
    const index = tabs.indexOf(tab);
    const destinations = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    const nextIndex = destinations[event.key];
    if (!Number.isInteger(nextIndex)) return;
    event.preventDefault();
    const next = tabs[nextIndex];
    activateTab(next);
    next.focus();
  });
}
document.querySelector('#workbench-release').addEventListener('click', () => {
  activateTab(document.querySelector('#tab-workbench'));
});

for (const swatch of document.querySelectorAll('[data-hex]')) {
  swatch.setAttribute('aria-label', '复制 ' + swatch.dataset.hex);
  swatch.addEventListener('click', () => copyText(swatch.dataset.hex, '已复制 ' + swatch.dataset.hex));
}

const downloads = [...document.querySelectorAll('[data-apk-download]')];
for (const link of downloads) {
  link.addEventListener('click', () => notify('请在浏览器的下载列表查看 APK'));
}

if (typeof IntersectionObserver === 'function') {
  const dock = document.querySelector('#mobile-download');
  const visible = new Set();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.intersectionRatio >= .75) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    dock.hidden = visible.size > 0;
  }, { threshold: .75 });
  downloads.filter(link => !dock.contains(link)).forEach(link => observer.observe(link));
}
