import { currentLocale } from '../js/config.js';
import { createNotificationMenu } from './NotificationMenu.js';

export default {
  title: 'Overlays/Contextual/Notification Menu',
  id: 'components-notificationmenu',
  argTypes: {
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
    ariaLabel: { control: 'text' },
    onItemClick: { action: 'itemClick' },
    onReadChange: { action: 'readChange' },
    onMarkAllRead: { action: 'markAllRead' },
    onViewAll: { action: 'viewAll' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Anchored notification popover with unread counter badge, per-item read/unread toggles, mark-all-read, loading skeleton and empty state. Applications own fetching and persistence.',
      },
    },
  },
  render: args => createNotificationMenu(args),
};

const items = [
  { id: 'a', title: 'Talebiniz onaylandı', description: 'Laboratuvar ekipmanları', time: '5 dakika önce' },
  { id: 'b', title: 'Yeni görev atandı', description: 'Dönem değerlendirme raporu', time: '1 saat önce' },
  { id: 'c', title: 'Ders programı güncellendi', time: 'Dün', read: true },
];

export const Default = { args: { items, loading: false, disabled: false, onItemClick: () => {}, onViewAll: () => {} } };
export const LongContent = {
  args: {
    ...Default.args,
    items: Array.from({ length: 18 }, (_, i) => ({ ...items[i % items.length], id: i })),
  },
};
export const Loading = { args: { loading: true } };
export const Empty = { args: { items: [] } };
export const Disabled = { args: { disabled: true } };

export const ViewAllLink = () => createNotificationMenu({
  items: [{ id: 1, title: currentLocale('tr') === 'en' ? 'Request approved' : 'Talep onaylandı' }],
  viewAllHref: '#notifications',
});
