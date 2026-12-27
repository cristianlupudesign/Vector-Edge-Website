/* Puts the owner's name and address into elements marked data-owner="name|address|town|line".
   Only in the private build (page opened with ?owner): build.js writes that version to private/, which is git-ignored.
   Without it the [placeholder] words stay, so nothing private reaches the public repo. */
function VE_FILL() {
  const o = window.VE_OWNER; if (!o) return;
  document.querySelectorAll('[data-owner]').forEach((e) => { const v = o[e.dataset.owner]; if (v) { e.textContent = v; e.classList.remove('k-ex'); } });
  // data-fit="40": one line, no wider than 40 mm
  document.fonts.ready.then(() => document.querySelectorAll('[data-fit]').forEach((e) => {
    e.style.whiteSpace = 'nowrap'; e.style.right = 'auto'; e.style.width = 'max-content';
    const max = e.dataset.fit * 96 / 25.4, w = e.getBoundingClientRect().width;
    if (w > max) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * max / w + 'px';
  }));
  document.querySelectorAll('[data-owner-hide]').forEach((e) => e.remove());
}
if (location.search === '?owner') document.write('<script src="../assets/private/owner.js"><\/script><script>VE_FILL()<\/script>');
