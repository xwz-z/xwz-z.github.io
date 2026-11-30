const viewer = document.querySelector('.demo-viewer');
const previews = [...document.querySelectorAll('.demo-preview')];
const screen = viewer.querySelector('.viewer-screen');
const title = viewer.querySelector('#viewer-title');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const visibleArea = new Map();
let preferredPreview;
let playingPreview;
let expandedPreview;
let dismissedPreview;

function updatePreview() {
  let next;
  if (!document.hidden && !expandedPreview && !reducedMotion.matches) {
    const visible = previews.filter(preview => visibleArea.get(preview) >= 0.6);
    next = visible.includes(preferredPreview) ? preferredPreview :
      visible.sort((a, b) => visibleArea.get(b) - visibleArea.get(a))[0];
    if (next === dismissedPreview) next = undefined;
  }
  if (playingPreview === next) return;
  playingPreview?.querySelector('video')?.pause();
  playingPreview = next;
  if (next) {
    const video = next.querySelector('video');
    video.muted = true;
    video.play().catch(() => { /* Click-to-play still works if autoplay is blocked. */ });
  }
}

if (typeof viewer.showModal === 'function') {
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      visibleArea.set(entry.target, entry.intersectionRatio);
      if (entry.intersectionRatio < 0.6 && dismissedPreview === entry.target) dismissedPreview = undefined;
    }
    updatePreview();
  }, {threshold: [0, 0.6, 0.75, 0.9, 1]}) : null;

  for (const preview of previews) {
    const button = preview.querySelector('button');
    const video = preview.querySelector('video');
    const caption = preview.closest('figure').querySelector('figcaption strong');
    button.hidden = false;
    video.controls = false;
    video.muted = true;
    observer?.observe(preview);

    function selectPreview() {
      if (expandedPreview) return;
      preferredPreview = preview;
      dismissedPreview = undefined;
      updatePreview();
    }
    preview.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') selectPreview();
    });
    button.addEventListener('focus', selectPreview);
    button.addEventListener('click', () => {
      expandedPreview = preview;
      const time = video.currentTime;
      updatePreview();
      title.textContent = caption.textContent;
      screen.append(video);
      video.controls = true;
      video.muted = false;
      viewer.showModal();
      if (time && video.currentTime !== time) video.currentTime = time;
      video.play().catch(() => { /* Native controls allow a manual retry. */ });
    });
  }

  reducedMotion.addEventListener('change', updatePreview);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) screen.querySelector('video')?.pause();
    updatePreview();
  });
  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => {
    const video = screen.querySelector('video');
    if (!video || !expandedPreview) return;
    const time = video.currentTime;
    video.pause();
    video.controls = false;
    video.muted = true;
    expandedPreview.prepend(video);
    if (time && video.currentTime !== time) video.currentTime = time;
    expandedPreview.querySelector('button').focus({preventScroll: true});
    dismissedPreview = preferredPreview = expandedPreview;
    expandedPreview = undefined;
    updatePreview();
  });
}
