// ファーストビュー: 照明が車体を横切って照らす
// 写真を替えるときは SHOTS を直す（ファイル、見せたい位置、代替テキスト）
(() => {
  const SHOTS = [
    ['assets/portfolio/midnight-urban-generated.jpg', '50% 60%', '雨上がりの夜の街に停まる黒いクーペ'],
    ['assets/portfolio/coastal-light-generated.jpg', '50% 65%', '夕暮れの海沿いに停まる黒いクーペ'],
    ['assets/portfolio/steel-detail-generated.jpg', '40% 50%', '銀色の車のヘッドライトとフェンダーの接写']
  ];
  const SWEEP = 3.4, HOLD = 4.2, OUT = 1.3; // 秒

  const hero = document.getElementById('hero');
  const stage = document.getElementById('stage');
  const button = document.getElementById('play');
  const first = stage.firstElementChild;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

  const shots = [];
  let cur = 0, t = 0;
  let want = !reduce.matches, seen = true, raf = 0, last = 0;

  // 暗い写真・照らされた写真・光の帯の3枚を重ねる
  async function load([src, position, alt]) {
    const el = document.createElement('div');
    el.className = 'shot';
    el.dataset.alt = alt;
    for (const name of ['dark', 'lit', 'beam']) {
      const img = new Image();
      img.className = name;
      img.alt = '';
      img.src = src;
      img.style.objectPosition = position;
      el.append(img);
    }
    await Promise.all([...el.children].map((img) => img.decode()));
    stage.append(el);
    shots.push(el);
  }

  // t: 照明が横切る → 照らしたまま見せる → 暗くなって次へ
  function paint() {
    const { style } = shots[cur];
    const out = t - SWEEP - HOLD;
    style.setProperty('--p', ease(t / SWEEP) * 154);
    style.setProperty('--b', t < SWEEP ? Math.sin(Math.PI * t / SWEEP) * 0.9 : 0);
    style.opacity = out > 0 ? 1 - ease(out / OUT) : Math.min(1, t / 0.5);
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    t += Math.min(0.05, (now - last) / 1000);
    last = now;
    // 次の写真が届くまでは、照らしたまま待つ
    if (shots.length < 2) t = Math.min(t, SWEEP + HOLD);
    if (t >= SWEEP + HOLD + OUT) {
      shots[cur].style.opacity = 0;
      cur = (cur + 1) % shots.length;
      t = 0;
      stage.setAttribute('aria-label', shots[cur].dataset.alt);
    }
    paint();
  }

  function sync() {
    const on = want && seen && !document.hidden;
    if (on && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    } else if (!on && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    button.textContent = want ? '動きを止める' : '動かす';
  }

  function setPlaying(on) {
    want = on;
    if (!on) { t = SWEEP; paint(); } // 止めたら、照らされた写真を見せる
    sync();
  }

  async function start() {
    let i = 0;
    // 最初に読めた写真から始める。読めない写真は飛ばす
    for (; i < SHOTS.length && !shots.length; i++) await load(SHOTS[i]).catch(() => {});
    if (!shots.length) return;
    first.classList.add('gone');
    stage.setAttribute('aria-label', shots[0].dataset.alt);
    button.hidden = false;
    button.addEventListener('click', () => setPlaying(!want));
    reduce.addEventListener('change', () => { if (reduce.matches) setPlaying(false); });
    document.addEventListener('visibilitychange', sync);
    new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; sync(); }).observe(hero);
    setPlaying(want);
    for (; i < SHOTS.length; i++) await load(SHOTS[i]).catch(() => {});
  }
  start();
})();
