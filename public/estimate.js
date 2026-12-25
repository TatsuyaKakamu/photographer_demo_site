// 概算見積もり。料金は estimate.html の data-price から読む
(() => {
  const TAX = 0.1;
  const form = document.getElementById('estimate-form');
  const lines = document.getElementById('lines');
  const state = document.getElementById('discount-state');
  const bar = document.getElementById('total-bar');
  const modal = document.getElementById('demo-modal');
  const options = [...form.querySelectorAll('[name="options"]')];
  const yen = (n) => `${n.toLocaleString('ja-JP')}円`;
  const item = (el, label = el.dataset.label) => ({ label, amount: Number(el.dataset.price) });

  const preset = () => form.querySelector('[name="preset"]:checked');
  const includes = (el) => el.dataset.includes.split(' ');

  function estimate() {
    const set = preset();
    const inside = includes(set);
    const chosen = options.filter((o) => o.checked);
    const discount = inside.every((key) => chosen.some((o) => o.value === key));

    const items = [item(form.querySelector('[name="base"]'))];
    if (discount) {
      items.push(item(set, `${set.dataset.label} プリセット`));
      for (const o of chosen) if (!inside.includes(o.value)) items.push(item(o, `${o.dataset.label}（追加）`));
    } else {
      for (const o of chosen) items.push(item(o));
    }
    const travel = form.elements.travel_distance.selectedOptions[0];
    if (Number(travel.dataset.price)) items.push(item(travel, `出張費 ${travel.dataset.label}`));

    const subtotal = items.reduce((sum, i) => sum + i.amount, 0);
    const tax = Math.round(subtotal * TAX);
    return { items, discount, subtotal, tax, total: subtotal + tax };
  }

  function render() {
    const e = estimate();
    const row = ({ label, amount }, className = '') => {
      const div = document.createElement('div');
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      div.className = className;
      dt.textContent = label;
      dd.textContent = yen(amount);
      div.append(dt, dd);
      return div;
    };
    lines.replaceChildren(
      ...e.items.map((i) => row(i)),
      row({ label: '小計', amount: e.subtotal }, 'sub'),
      row({ label: '消費税(10%)', amount: e.tax }),
      row({ label: '税込概算合計', amount: e.total }, 'total')
    );
    const message = e.discount
      ? 'プリセット割引が適用されています。'
      : 'プリセット内の項目が外れたため、単品価格に切り替わりました。';
    if (state.textContent !== message) state.textContent = message;
    state.classList.toggle('off', !e.discount);
    bar.querySelector('b').textContent = yen(e.total);
  }

  function applyPreset() {
    const inside = includes(preset());
    for (const o of options) o.checked = inside.includes(o.value);
  }

  form.addEventListener('change', (e) => {
    if (e.target.name === 'preset') applyPreset();
    render();
  });
  // 戻る操作で入力が復元されたときも、金額を合わせる
  window.addEventListener('pageshow', render);
  render();

  // スマホ: 内訳が見えていない間だけ、画面の下に合計を出す
  bar.hidden = false;
  new IntersectionObserver((e) => bar.classList.toggle('away', e[e.length - 1].isIntersecting))
    .observe(lines);

  form.querySelector('[type="submit"]').disabled = false; // スクリプトなしでは送れないようにしてある
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (modal.showModal) modal.showModal();
    else window.location.href = 'thanks.html';
  });
  modal.querySelector('button').addEventListener('click', () => modal.close());
  modal.addEventListener('click', (e) => {
    const r = modal.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (e.target === modal && !inside) modal.close();
  });
  // 完了画面から戻ったときに、開いたまま残らないようにする
  window.addEventListener('pagehide', () => { if (modal.open) modal.close(); });
})();
