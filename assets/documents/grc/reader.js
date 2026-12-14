/* A small, dependency-free page reader. The PDF is the accessible text copy. */
document.querySelectorAll('.page-reader').forEach(reader => {
  const total = Number(reader.dataset.pageCount), img = reader.querySelector('.paper-page');
  const input = reader.querySelector('input'), status = reader.querySelector('.page-status');
  const viewport = reader.querySelector('.page-viewport'), zoom = reader.querySelector('select');
  let page = 1;
  function show(next) {
    if (!Number.isFinite(next)) next = page;
    page = Math.max(1, Math.min(total, Math.trunc(next)));
    const src = reader.dataset.directory + String(page).padStart(2, '0') + '.png';
    img.src = src; img.alt = `Page ${page} of ${total}. For selectable text use the full PDF.`;
    input.value = page; status.textContent = `Page ${page} of ${total}`;
    reader.querySelectorAll('[data-step]').forEach(btn => btn.disabled = Number(btn.dataset.step) < 0 ? page === 1 : page === total);
    viewport.scrollTop = 0; viewport.scrollLeft = 0;
  }
  reader.querySelectorAll('[data-step]').forEach(btn => btn.addEventListener('click', () => {show(page + Number(btn.dataset.step)); if(btn.closest('.page-footer')) viewport.scrollIntoView({block:'start'});}));
  input.addEventListener('change', () => show(Number(input.value)));
  input.addEventListener('keydown', e => {if(e.key==='Enter'){show(Number(input.value));input.blur();}});
  viewport.addEventListener('keydown', e => {if(zoom.value==='fit' && ['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(page+(e.key==='ArrowLeft'?-1:1));}});
  zoom.addEventListener('change', () => {img.style.width = zoom.value === 'fit' ? '100%' : `${918 * Number(zoom.value)/100}px`; img.style.maxWidth = zoom.value === 'fit' ? '100%' : 'none';});
  show(1);
});
