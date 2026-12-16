/* Registers the Morphix DevTools panel and an Elements sidebar pane. */
chrome.devtools.panels.create('Morphix', '../icons/icon32.png', 'src/devpanel.html');
function probe() {
  var e = $0; if (!e || e.nodeType !== 1) return {note: 'Select an element in the Elements panel.'};
  var cs = getComputedStyle(e), r = e.getBoundingClientRect();
  function rgb(s) { var m = /rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?/.exec(s); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; }
  function L(c) { var f = function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }
  var bg = [255, 255, 255], n = e, img = false;
  while (n && n.nodeType === 1) { var s = getComputedStyle(n); if (s.backgroundImage !== 'none') img = true; var c = rgb(s.backgroundColor); if (c && c[3] > 0) { bg = [c[0] * c[3] + bg[0] * (1 - c[3]), c[1] * c[3] + bg[1] * (1 - c[3]), c[2] * c[3] + bg[2] * (1 - c[3])]; if (c[3] >= 1) break; } n = n.parentElement; }
  var fg = rgb(cs.color), ratio = null; if (fg) { var a = L(fg), b = L(bg); ratio = +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2); }
  var name = e.getAttribute('aria-label') || (e.textContent || '').trim().slice(0, 60) || e.getAttribute('alt') || e.getAttribute('title') || '';
  return {element: e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + [].slice.call(e.classList, 0, 3).join('.') : ''), size: Math.round(r.width) + ' × ' + Math.round(r.height) + ' px',
    font: cs.fontFamily.split(',')[0] + ' · ' + cs.fontSize + ' · ' + cs.fontWeight, color: cs.color, background: cs.backgroundColor, contrastRatio: ratio, contrastNote: img ? 'Background image present — ratio is approximate' : (ratio == null ? '' : ratio >= 4.5 ? 'Passes AA' : 'Below AA 4.5:1'),
    touchTarget: (r.width >= 24 && r.height >= 24) ? 'OK (≥ 24px)' : 'Too small (< 24px)', accessibleName: name || '(none)', role: e.getAttribute('role') || '', display: cs.display, position: cs.position};
}
chrome.devtools.panels.elements.createSidebarPane('Morphix Design', pane => {
  const update = () => pane.setExpression('(' + probe.toString() + ')()', 'Selected element');
  chrome.devtools.panels.elements.onSelectionChanged.addListener(update); update();
});
