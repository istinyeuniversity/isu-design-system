import { currentLocale } from '../js/config.js';
import { createCard } from './Card.js';
import { createChip } from './Chip.js';
import { createTimeline } from './Timeline.js';

export default {
  title: 'Data Display/Timeline',
  id: 'components-timeline',
  argTypes: {
    items: { control: 'object' },
  },
};

const Template = ({ items }) => {
  return createTimeline({ items });
};

export const Default = Template.bind({});
Default.args = {
  items: [
    {
      status: 'completed',
      title: 'Başvuru Alındı',
      date: '25.10.2025',
      person: 'Dr. Ahmet Yılmaz',
      note: 'Başvuru başarıyla alındı ve incelenmeye gönderildi.'
    },
    {
      status: 'active',
      title: 'Değerlendirme Aşamasında',
      date: '26.10.2025',
      person: 'Prof. Dr. Ayşe Demir',
      note: 'Belgeler inceleniyor.'
    },
    {
      status: 'pending',
      title: 'Onay Bekleniyor',
      date: '',
      person: '',
      note: ''
    }
  ],
};

export const Completed = Template.bind({});
Completed.args = {
  items: [
    {
      status: 'completed',
      title: 'Adım 1 Tamamlandı',
      date: '01.10.2025',
    },
    {
      status: 'completed',
      title: 'Adım 2 Tamamlandı',
      date: '05.10.2025',
    },
    {
      status: 'completed',
      title: 'Adım 3 Tamamlandı',
      date: '10.10.2025',
    }
  ],
};

export const WithPerson = Template.bind({});
WithPerson.args = {
  items: [
    {
      status: 'completed',
      title: 'İnceleme Tamamlandı',
      date: '20.10.2025',
      person: 'Prof. Dr. Mehmet Kaya',
    },
    {
      status: 'active',
      title: 'Onay Bekleniyor',
      date: '25.10.2025',
      person: 'Doç. Dr. Zeynep Öz',
    }
  ],
};


export const ActivityFeed = () => {
  const en = currentLocale('tr') === 'en';
  const title = en ? 'Request history' : 'Talep geçmişi';
  const events = [
    {
      title: en ? 'Comment added' : 'Yorum eklendi', person: 'Ece Demir', comment: true,
      dateTime: '2026-12-30T15:10:00+03:00',
      note: en ? 'The lab equipment will be delivered to room B-204 on Friday morning.'
        : 'Laboratuvar malzemeleri cuma sabahı B-204 numaralı dersliğe teslim edilecek.',
    },
    {
      title: en ? 'Assigned to Purchasing' : 'Satın Alma birimine atandı',
      person: 'Deniz Akar', dateTime: '2026-12-30T13:45:00+03:00',
    },
    {
      title: en ? 'Request created' : 'Talep oluşturuldu',
      person: 'Ada Yılmaz', dateTime: '2026-12-29T09:20:00+03:00',
    },
  ];
  const format = new Intl.DateTimeFormat(en ? 'en-GB' : 'tr-TR', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Istanbul',
  });
  const card = createCard({ title });
  const controls = document.createElement('div');
  controls.className = 'isu-filter-toolbar-tags isu-card-title';
  const count = document.createElement('span');
  count.className = 'isu-body-sm';
  count.setAttribute('role', 'status');
  const history = document.createElement('div');
  function show(commentsOnly) {
    const items = events.filter(event => !commentsOnly || event.comment).map(event => ({
      ...event, status: 'completed', date: format.format(new Date(event.dateTime)),
    }));
    history.replaceChildren(createTimeline({ ariaLabel: title, items }));
    count.textContent = en ? `Events: ${items.length}` : `Kayıt sayısı: ${items.length}`;
  }
  controls.append(createChip({ label: en ? 'Comments only' : 'Yalnızca yorumlar', onChange: show }), count);
  card.append(controls, history);
  show(false);
  return card;
};
ActivityFeed.storyName = 'Activity Feed';
