/* Botão de copiar o e-mail (páginas Início e Currículo). */
(function () {
  var btn = document.getElementById('copy');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var el = document.getElementById('email');
    var msg = document.getElementById('copy-msg');
    function fallback() {
      var r = document.createRange(); r.selectNodeContents(el);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      msg.textContent = 'Selecionado. Use Ctrl+C ou o menu de copiar.';
    }
    try {
      navigator.clipboard.writeText(el.textContent).then(function () { msg.textContent = 'E-mail copiado.'; }, fallback);
    } catch (e) { fallback(); }
  });
})();

/* Menu interativo (estilo Van Holtz). */
(function () {
  var toggle = document.getElementById('vh-toggle');
  var panel = document.getElementById('vh-panel');
  var preview = document.getElementById('vh-preview');
  var icon = toggle ? toggle.querySelector('.vh-nav__icon') : null;
  if (!toggle || !panel) return;

  var defaultPreviewText = 'Passe o mouse ou use Tab/setas para ver o resumo de cada item.';

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (icon) icon.textContent = open ? '−' : '+';
  }

  toggle.addEventListener('click', function () {
    var isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  var items = panel.querySelectorAll('.vh-nav__item');
  items.forEach(function (item) {
    var desc = item.getAttribute('data-desc');
    var link = item.querySelector('a');
    if (!desc || !preview) return;

    function showDesc() {
      preview.textContent = desc;
    }

    function resetDesc() {
      preview.textContent = defaultPreviewText;
    }

    item.addEventListener('mouseenter', showDesc);
    item.addEventListener('mouseleave', resetDesc);
    if (link) {
      link.addEventListener('focus', showDesc);
      link.addEventListener('blur', resetDesc);
    }
  });
})();

/* Transição de tela cheia ao clicar em links internos */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var overlay = document.createElement('div');
  overlay.className = 'page-transition';
  overlay.setAttribute('aria-hidden', 'true');

  var titleEl = document.createElement('div');
  titleEl.className = 'page-transition__title';
  overlay.appendChild(titleEl);
  document.body.appendChild(overlay);

  function getLabel(link) {
    var heading = link.querySelector('h3');
    if (heading && heading.textContent.trim()) return heading.textContent.trim();
    return link.textContent.replace('→', '').trim() || 'Abrindo';
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href]');
    if (!link) return;
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (link.target === '_blank' || link.hasAttribute('download')) return;

    var href = link.getAttribute('href');
    if (!href || href.charAt(0) === '#' || href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0) return;

    var url;
    try {
      url = new URL(href, window.location.href);
    } catch (_) {
      return;
    }

    if (url.origin !== window.location.origin) return;

    e.preventDefault();
    titleEl.textContent = getLabel(link);
    overlay.classList.add('is-active');

    window.setTimeout(function () {
      window.location.href = url.href;
    }, 450);
  });
})();
