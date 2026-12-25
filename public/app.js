// 全ページ共通: メニュー、現れる動き、固定ボタン
(() => {
  const bar = document.querySelector('.bar');
  const menu = bar.querySelector('.menu');
  const setMenu = (open) => {
    bar.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  };
  menu.addEventListener('click', () => setMenu(!bar.classList.contains('open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bar.classList.contains('open')) { setMenu(false); menu.focus(); }
  });
  document.addEventListener('click', (e) => { if (!bar.contains(e.target) || e.target.closest('nav a')) setMenu(false); });

  const reveal = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      reveal.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach((el) => reveal.observe(el));

  // 固定の「概算見積もり」は、ファーストビューと見積もりの案内・フッターが見えている間は隠す
  const fab = document.querySelector('.fab');
  if (fab) {
    const visible = new Set([document.getElementById('hero')]);
    const watch = new IntersectionObserver((entries) => {
      for (const e of entries) visible[e.isIntersecting ? 'add' : 'delete'](e.target);
      fab.classList.toggle('show', visible.size === 0);
    });
    ['#hero', '#ask', '.foot'].forEach((s) => watch.observe(document.querySelector(s)));
  }
})();
