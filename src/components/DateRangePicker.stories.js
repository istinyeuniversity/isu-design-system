import { controlSizes } from '../js/control-size.js';
import { createDateRangePicker } from './DatePicker.js';

export default {
  title: 'Forms/Date/Date Range',
  id: 'forms-date-range-picker',
  parameters: { previewWidth: 'dateRange' },
  argTypes: {
    size: { control: 'select', options: controlSizes },
    locale: { control: 'select', options: ['tr', 'en'] },
    showPresets: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: args => createDateRangePicker({ startName: 'start', endName: 'end', ...args }),
};

export const Default = { args: { showPresets: true, disabled: false } };
export const Selected = { args: { value: { start: '2026-12-01', end: '2026-12-15' } } };
export const AcrossMonths = { args: { value: { start: '2026-12-28', end: '2027-01-05' }, locale: 'en' } };
export const Restricted = {
  args: {
    min: '2026-12-01', max: '2026-12-31', showPresets: false,
    disableDates: date => [0, 6].includes(date.getDay()),
  },
};
export const Disabled = { args: { ...Selected.args, disabled: true } };
