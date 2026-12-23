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
const pausedPreviews = new WeakSet();

function updatePreview() {
  let next;
  if (!document.hidden && !expandedPreview && !reducedMotion.matches) {
    const visible = previews.filter(preview => visibleArea.get(preview) >= 0.6);
    next = visible.includes(preferredPreview) ? preferredPreview :
      visible.sort((a, b) => visibleArea.get(b) - visibleArea.get(a))[0];
    if (next === dismissedPreview || pausedPreviews.has(next)) next = undefined;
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
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'preview-toggle';
    const zh = document.documentElement.lang.startsWith('zh');
    function syncControl() {
      const paused = pausedPreviews.has(preview);
      const playing = !video.paused && video.parentElement === preview;
      const action = paused ? (zh ? '继续预览' : 'Resume preview') : (zh ? '暂停预览' : 'Pause preview');
      video.toggleAttribute('data-playing', playing);
      toggle.hidden = !paused && !playing;
      toggle.classList.toggle('paused', paused);
      toggle.setAttribute('aria-label', action + ' · ' + caption.textContent);
      toggle.title = action;
    }
    toggle.addEventListener('click', () => {
      preferredPreview = preview;
      if (pausedPreviews.has(preview)) pausedPreviews.delete(preview);
      else pausedPreviews.add(preview);
      updatePreview();
      syncControl();
    });
    preview.append(toggle);
    video.addEventListener('playing', syncControl);
    video.addEventListener('pause', syncControl);
    syncControl();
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
      pausedPreviews.delete(preview);
      toggle.hidden = true;
      expandedPreview = preview;
      const time = video.currentTime;
      updatePreview();
      title.textContent = caption.textContent;
      screen.append(video);
      video.controls = true;
      video.muted = true;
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

// Keep the original preview link working after replacing the animation.
function revealArchitecture() {
  const id = location.hash === '#forediffusion-demo' ? 'forediffusion-architecture' : location.hash.slice(1);
  if (!['forediffusion-architecture', 'intentwam-architecture'].includes(id)) return;
  const architecture = document.getElementById(id);
  if (!architecture) return;
  architecture.closest('details').open = true;
  // Keep a deep link in the context of its paper, even after native hash scrolling.
  const paper = architecture.closest('.study');
  const start = matchMedia('(max-width: 43rem)').matches
    ? paper.querySelector('.paper-brief:not([hidden]), .paper-copy > .summary') : paper;
  const inset = architecture.getBoundingClientRect().top - start.getBoundingClientRect().top;
  architecture.style.scrollMarginTop = inset + parseFloat(getComputedStyle(start).scrollMarginTop) + 'px';
  architecture.scrollIntoView({behavior: 'instant', block: 'start'});
}
window.addEventListener('hashchange', revealArchitecture);
window.addEventListener('pageshow', event => {
  if (!event.persisted && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') revealArchitecture();
});
revealArchitecture();

const figureViewer = document.querySelector('.figure-viewer');
if (figureViewer && typeof figureViewer.showModal === 'function') {
  const figureImage = new Image();
  const figureTitle = figureViewer.querySelector('#figure-title');
  const canvas = document.createElement('div');
  canvas.className = 'architecture-canvas';
  const zoom = document.createElement('button');
  zoom.type = 'button';
  zoom.className = 'architecture-zoom';
  figureTitle.after(zoom);
  const chinese = document.documentElement.lang.startsWith('zh');
  function setZoom(expanded) {
    canvas.classList.toggle('magnified', expanded);
    zoom.textContent = expanded ? (chinese ? '适应窗口' : 'Fit') : (chinese ? '放大' : 'Zoom in');
    canvas.scrollTo(0, 0);
  }
  zoom.addEventListener('click', () => setZoom(!canvas.classList.contains('magnified')));
  for (const link of document.querySelectorAll('.publication a.plate')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const article = link.closest('.publication');
      figureTitle.textContent = article.querySelector('.short-title, h3').textContent.replace(/:$/, '');
      const architecture = link.closest('.architecture, .iw-original');
      const paper = link.closest('.study');
      zoom.hidden = !paper;
      if (paper) {
        if (architecture) figureTitle.textContent = architecture.querySelector('input:checked + label')?.textContent || 'IntentWAM';
        figureViewer.append(canvas);
        canvas.append(figureImage);
        setZoom(false);
      } else {
        canvas.remove();
        figureViewer.append(figureImage);
      }
      figureImage.src = link.href;
      figureImage.alt = link.querySelector('img').alt;
      figureViewer.showModal();
    });
  }
  figureViewer.querySelector('.viewer-close').addEventListener('click', () => figureViewer.close());
  figureViewer.addEventListener('click', event => {
    if (event.target === figureViewer) figureViewer.close();
  });
}
