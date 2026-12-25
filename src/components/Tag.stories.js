export default {
  title: 'Data Display/Tag',
  id: 'components-tag',
};

const TONES = { gray: 'Gri', blue: 'Mavi', green: 'Yeşil', yellow: 'Sarı', orange: 'Turuncu', red: 'Kırmızı', purple: 'Mor' };

export const Tones = () => `<div class="isu-flex gap-2 flex-wrap">${
  Object.entries(TONES).map(([tone, name]) => `<span class="isu-tag isu-tag-${tone}">${name}</span>`).join('')
}</div>`;
