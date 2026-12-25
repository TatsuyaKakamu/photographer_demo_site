// 作例の絞り込みと拡大画面。題名・撮影データ・説明は HTML の .work から読む
(() => {
  const works = [...document.querySelectorAll('.work')];

  const filter = document.querySelector('.filter');
  if (filter) {
    filter.hidden = false;
    filter.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (!button) return;
      for (const b of filter.children) b.setAttribute('aria-pressed', String(b === button));
      const scene = button.dataset.filter;
      for (const w of works) w.hidden = scene !== 'All' && w.dataset.scene !== scene;
    });
  }

  const box = document.createElement('dialog');
  if (!box.showModal) return; // 使えないブラウザーでは、リンクのまま写真だけを開く
  document.documentElement.classList.add('has-box');
  box.className = 'box';
  box.setAttribute('aria-labelledby', 'box-title');
  box.innerHTML = `
    <button type="button" class="close" aria-label="閉じる">×</button>
    <div class="view">
      <div class="ba">
        <img class="after" draggable="false">
        <img class="before" alt="" draggable="false">
        <span class="tag l">BEFORE 撮って出し</span>
        <span class="tag r">AFTER レタッチ</span>
        <span class="edge"></span>
      </div>
    </div>
    <div class="info">
      <input type="range" min="0" max="100" value="50" aria-label="Before/After 比較スライダー">
      <div class="steps">
        <button type="button" data-step="-1" aria-label="前の作品">←</button>
        <span class="count"></span>
        <button type="button" data-step="1" aria-label="次の作品">→</button>
      </div>
      <h2 id="box-title"></h2>
      <p class="scene"></p>
      <div class="detail"></div>
      <p class="hint">撮影データと Before/After は見本です。</p>
      <p class="hint keys">← → で前後、Esc で閉じる / ハンドルをドラッグで Before/After</p>
    </div>`;
  document.body.append(box);

  const $ = (s) => box.querySelector(s);
  const ba = $('.ba'), after = $('.after'), before = $('.before'), range = $('input');
  let list = [], index = 0;

  const setPos = (value) => {
    range.value = value;
    ba.style.setProperty('--pos', `${range.value}%`);
  };

  function show(i) {
    index = (i + list.length) % list.length;
    const work = list[index];
    const img = work.querySelector('img');
    ba.style.setProperty('--r', work.style.getPropertyValue('--r'));
    // 前の写真が残って見えないように、いったん外してから入れる
    for (const el of [after, before]) { el.removeAttribute('src'); el.src = work.querySelector('a').href; }
    after.alt = img.alt;
    $('#box-title').textContent = work.querySelector('.cap span').textContent;
    $('.scene').textContent = work.dataset.scene;
    $('.count').textContent = `${index + 1} / ${list.length}`;
    $('.detail').replaceChildren(...[...work.querySelector('.meta').children].map((n) => n.cloneNode(true)));
    setPos(50);
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('.work a');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    list = works.filter((w) => !w.hidden);
    show(list.indexOf(link.closest('.work')));
    box.showModal();
    document.documentElement.classList.add('locked');
  });
  box.addEventListener('close', () => {
    document.documentElement.classList.remove('locked');
    list[index].querySelector('a').focus(); // 最後に見ていた作例へ戻る
  });
  $('.close').addEventListener('click', () => box.close());
  $('.steps').addEventListener('click', (e) => {
    const step = e.target.closest('button')?.dataset.step;
    if (step) show(index + Number(step));
  });
  range.addEventListener('input', () => setPos(range.value));
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      setPos(e.key === 'Home' ? 0 : 100);
      return;
    }
    // スライダーの上では、矢印キーは比較の位置を動かす
    if (e.target === range || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    show(index + (e.key === 'ArrowRight' ? 1 : -1));
  });

  // 写真の上: マウスのドラッグと、指でつまみを引く操作は比較。指でほかの所を横に払うと前後、軽く触れると比較の位置
  let from = null;
  const at = (e) => {
    const r = ba.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width) * 100;
  };
  ba.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    const near = Math.abs(at(e) - range.value) / 100 * ba.clientWidth < 28;
    from = { id: e.pointerId, x: e.clientX, y: e.clientY, drag: e.pointerType === 'mouse' || near };
    ba.setPointerCapture(e.pointerId);
    if (from.drag) { e.preventDefault(); setPos(at(e)); }
  });
  ba.addEventListener('pointermove', (e) => {
    if (from?.id === e.pointerId && from.drag) setPos(at(e));
  });
  ba.addEventListener('pointerup', (e) => {
    if (from?.id !== e.pointerId) return;
    const dx = e.clientX - from.x, dy = e.clientY - from.y, { drag } = from;
    from = null;
    if (drag) return;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
    else if (Math.hypot(dx, dy) < 10) setPos(at(e));
  });
  ba.addEventListener('pointercancel', () => { from = null; });
})();
