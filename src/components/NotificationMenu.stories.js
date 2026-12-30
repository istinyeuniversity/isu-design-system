import { createNotificationMenu } from './NotificationMenu.js';

export default {
  title: 'Overlays/NotificationMenu',
  id: 'components-notificationmenu',
  render: args => createNotificationMenu(args),
};

const items = [
  { id: 'a', title: 'Talebiniz onaylandı', description: 'Laboratuvar ekipmanları', time: '5 dakika önce' },
  { id: 'b', title: 'Yeni görev atandı', description: 'Dönem değerlendirme raporu', time: '1 saat önce' },
  { id: 'c', title: 'Ders programı güncellendi', time: 'Dün', read: true },
];
export const Default = { args: { items, onItemClick: () => {}, onViewAll: () => {} } };
export const LongContent = { args: {
  ...Default.args, items: Array.from({ length: 18 }, (_, i) => ({ ...items[i % items.length], id: i })),
} };
export const Loading = { args: { loading: true } };
export const Empty = { args: { items: [] } };
export const Disabled = { args: { disabled: true } };
