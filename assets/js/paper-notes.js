function initPaperNotes() {
  const cn = document.documentElement.lang.startsWith('zh');
  const t = (en, zh) => cn ? zh : en;
  // Group both disclosures within their paper, leaving the complete text
  // in its original positions for print and readers without JavaScript.
  for (const paper of document.querySelectorAll('.study')) {
    const brief = paper.querySelector('.paper-brief');
    const notes = document.createElement('details');
    if (!brief || paper.querySelector('.paper-actions') || !('name' in notes) || !CSS.supports('selector(:has(*))')) continue;
    const abstract = paper.querySelector('.summary');
    const insight = paper.querySelector('.paper-insight');
    const method = paper.querySelector('.paper-details');
    const actions = document.createElement('div');
    actions.className = 'paper-actions';
    notes.className = 'paper-notes';
    notes.name = method.name = 'paper-' + paper.closest('section').getAttribute('aria-labelledby');

    const summary = document.createElement('summary');
    summary.innerHTML = '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M10 5Q6 2 1.5 3.5v12Q6 14 10 17q4-3 8.5-1.5v-12Q14 2 10 5Zm0 0v12"/></svg>';
    const heading = document.createElement('h4');
    heading.textContent = t('Summary', '摘要');
    notes.append(summary, heading);
    function setLabel(control, full, short) {
      const label = document.createElement('span');
      label.className = 'action-label';
      label.textContent = full;
      const compact = document.createElement('span');
      compact.className = 'action-short';
      compact.textContent = short;
      const icon = control.querySelector('svg');
      control.replaceChildren(...(icon ? [icon] : []), label, compact);
      control.setAttribute('aria-label', full);
    }
    setLabel(summary, t('Summary & insight', '摘要与洞察'), t('Summary', '摘要与洞察'));
    const diagram = method.querySelector('summary');
    setLabel(diagram, diagram.textContent.trim(), t('Explore', '交互架构'));
    method.before(actions);
    actions.append(notes, method);

    function layout(printing) {
      brief.hidden = false;
      actions.hidden = printing;
      if (printing) {
        brief.after(abstract);
        actions.after(insight);
      } else {
        notes.append(abstract, insight);
      }
    }
    layout(false);
    window.addEventListener('beforeprint', () => layout(true));
    window.addEventListener('afterprint', () => layout(false));
  }
}
initPaperNotes();
document.addEventListener('profilelanguagechange', initPaperNotes);
