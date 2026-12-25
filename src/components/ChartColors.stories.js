export default {
  title: 'Foundations/Chart Colors',
  id: 'foundations-chart-colors',
};

const NAMES = ['Mavi', 'Turuncu', 'Turkuaz', 'Mor', 'Hardal', 'Pembe'];

export const Palette = () => `<ul class="isu-flex gap-4 flex-wrap" style="list-style: none; margin: 0; padding: 0">${
  NAMES.map((name, i) => `<li class="isu-caption">
    <span aria-hidden="true" style="display: block; width: 6rem; height: 3rem; border-radius: 0.375rem; background: var(--isu-chart-${i + 1})"></span>
    ${name}<br><code>--isu-chart-${i + 1}</code></li>`).join('')
}</ul>`;
