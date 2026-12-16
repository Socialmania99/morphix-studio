(() => {
  const REPO = 'https://github.com/YOUR-USERNAME/morphix-studio';
  const root = document.documentElement;
  document.querySelectorAll('a[data-repo]').forEach(a => { a.href = REPO + (a.dataset.path || ''); });
  const tb = document.querySelector('.theme');
  const paint = () => { tb.textContent = root.dataset.theme === 'light' ? '☾' : '☀'; tb.setAttribute('aria-pressed', String(root.dataset.theme === 'light')); };
  tb.addEventListener('click', () => { const t = root.dataset.theme === 'light' ? 'dark' : 'light'; root.dataset.theme = t; try { localStorage.setItem('mx-theme', t); } catch (e) {} paint(); });
  paint();
  const menu = document.querySelector('.menu'), nav = document.getElementById('nav');
  menu.addEventListener('click', () => { const o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(o)); });
  document.querySelectorAll('pre').forEach(p => { const b = document.createElement('button'); b.className = 'copy'; b.type = 'button'; b.textContent = 'Copy'; b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(p.innerText.replace(/\nCopy$/, '')); b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1400); } catch (e) { b.textContent = 'Press Ctrl+C'; } }); p.append(b); });
  const links = [...document.querySelectorAll('.toc a')];
  if (links.length && 'IntersectionObserver' in window) {
    const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a])); const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) { links.forEach(l => l.classList.remove('on')); map.get(e.target.id)?.classList.add('on'); } }); }, {rootMargin: '-80px 0px -70% 0px'});
    document.querySelectorAll('.prose h2[id],.prose h3[id]').forEach(h => io.observe(h));
  }
})();
