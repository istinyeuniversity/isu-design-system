import { t } from '../js/config.js';
/**
 * @typedef {object} TimelineItem
 * @property {string} title
 * @property {string} [date] Display date.
 * @property {string} [dateTime] Machine-readable date for `<time datetime>`.
 * @property {string} [person]
 * @property {string} [note]
 * @property {'completed' | 'active' | 'pending'} [status='pending']
 */

/**
 * @typedef {object} TimelineOptions
 * @property {TimelineItem[]} [items=[]]
 * @property {string} [ariaLabel='Timeline']
 */

/**
 * Vertical process timeline (e.g. application status history).
 * @param {TimelineOptions} [options]
 * @returns {HTMLDivElement}
 */
export function createTimeline({ items = [], ariaLabel = t('timeline.label', 'Timeline') } = {}) {
  const timeline = document.createElement('div');
  timeline.className = 'isu-timeline';
  timeline.setAttribute('role', 'list');
  timeline.setAttribute('aria-label', ariaLabel);

  items.forEach((item, index) => {
    const timelineItem = document.createElement('div');
    timelineItem.className = `isu-timeline-item ${item.status || 'pending'}`;
    timelineItem.setAttribute('role', 'listitem');
    
    const statusMap = {
      completed: 'completed',
      active: 'current',
      pending: 'pending'
    };
    timelineItem.setAttribute('aria-current', statusMap[item.status] === 'current' ? 'step' : 'false');

    const marker = document.createElement('div');
    marker.className = 'isu-timeline-marker';
    marker.setAttribute('aria-hidden', 'true');
    timelineItem.appendChild(marker);

    const content = document.createElement('div');
    content.className = 'isu-timeline-content';

    if (item.title) {
      const title = document.createElement('h3');
      title.className = 'isu-timeline-title';
      title.textContent = item.title;
      content.appendChild(title);
    }

    if (item.date) {
      const date = document.createElement('time');
      date.className = 'isu-timeline-date';
      date.textContent = item.date;
      if (item.dateTime) {
        date.setAttribute('datetime', item.dateTime);
      }
      content.appendChild(date);
    }

    if (item.person) {
      const person = document.createElement('div');
      person.className = 'isu-timeline-person';
      const prefix = document.createElement('span');
      prefix.className = 'isu-sr-only';
      prefix.textContent = t('timeline.actor', 'İşlemi yapan') + ' ';
      person.append(prefix, String(item.person));
      content.appendChild(person);
    }

    if (item.note) {
      const note = document.createElement('div');
      note.className = 'isu-timeline-note';
      note.textContent = item.note;
      content.appendChild(note);
    }

    timelineItem.appendChild(content);
    timeline.appendChild(timelineItem);
  });

  return timeline;
}

