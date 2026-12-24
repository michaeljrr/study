(function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const urlOf = s => s.url || `https://michaeljrr.github.io/${s.id}/`;

  // All sites share the michaeljrr.github.io origin, so their saved progress is readable here.
  function progress(p) {
    if (!p) return '';
    let n = 0;
    try {
      n = Object.values(JSON.parse(localStorage.getItem(p.key)) || {})
        .filter(v => v && typeof v === 'object' ? v.s >= (p.min || 1) : v).length;
    } catch (e) { /* no storage */ }
    if (!n) return '';
    n = Math.min(n, p.total);
    return `<div class="prog"><span>${n} of ${p.total} ${esc(p.label)}</span><div class="bar"><i style="width:${100 * n / p.total}%"></i></div></div>`;
  }

  const card = s => `<article class="card" style="--hue:${esc(s.color || '#5c5962')}">
    <div class="art" aria-hidden="true"><svg viewBox="0 0 400 170"></svg><p class="say"></p></div>
    <div class="body">
      <h3><a class="main" href="${esc(urlOf(s))}">${esc(s.title)}</a>${s.code ? `<span class="code">${esc(s.code)}</span>` : ''}</h3>
      <p>${esc(s.about)}</p>
      ${s.facts ? `<p class="facts">${s.facts.map(f => `<span>${esc(f)}</span>`).join('')}</p>` : ''}
      ${progress(s.progress)}
      ${s.links ? `<ul class="links">${s.links.map(([t, u]) => `<li><a href="${esc(new URL(u, urlOf(s)).href)}">${esc(t)}</a></li>`).join('')}</ul>` : ''}
    </div></article>`;

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover)').matches;

  function animate(el, site) {
    const frames = (ART[site.art] || ART.cards)(), svg = el.querySelector('svg'), say = el.querySelector('.say');
    let i = frames.length - 1, timer = 0;
    const show = () => { svg.innerHTML = frames[i].svg; say.textContent = frames[i].say; };
    const next = () => { i = (i + 1) % frames.length; show(); };
    const play = () => { if (!timer && !calm.matches) { next(); timer = setInterval(next, 1500); } };
    const stop = () => { clearInterval(timer); timer = 0; };
    show();
    if (hover) {
      el.addEventListener('pointerenter', play); el.addEventListener('pointerleave', stop);
      el.addEventListener('focusin', play); el.addEventListener('focusout', stop);
    } else {
      new IntersectionObserver(([e]) => e.isIntersecting ? play() : stop(), { threshold: .7 }).observe(el);
    }
  }

  function render() {
    const root = document.getElementById('sites');
    root.innerHTML = GROUPS.map(g => {
      const list = SITES.filter(s => s.group === g.id);
      return list.length ? `<section><h2>${esc(g.title)}</h2><div class="grid">${list.map(card).join('')}</div></section>` : '';
    }).join('');
    const shown = GROUPS.flatMap(g => SITES.filter(s => s.group === g.id));
    root.querySelectorAll('.card').forEach((el, i) => animate(el, shown[i]));
  }
  render();
  // Coming back with the browser's Back button: refresh the progress bars.
  addEventListener('pageshow', e => { if (e.persisted) render(); });

  const btn = document.getElementById('theme'), html = document.documentElement;
  const dark = () => html.dataset.theme ? html.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const label = () => { btn.textContent = dark() ? 'Light mode' : 'Dark mode'; };
  btn.addEventListener('click', () => {
    html.dataset.theme = dark() ? 'light' : 'dark';
    try { localStorage.setItem('hub.theme', JSON.stringify(html.dataset.theme)); } catch (e) { /* no storage */ }
    label();
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', label);
  label();
})();
