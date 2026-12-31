import { controlSizes } from '../js/control-size.js';
import { createToggleGroup } from './Button.js';

export default {
  title: 'Actions/Button/Toggle Group',
  id: 'components-button',
};

const ToggleGroupTemplate = (args) => createToggleGroup(args);

const toggleGroupArgTypes = {
  variant: {
    control: { type: 'select' },
    options: ['primary', 'secondary', 'outline', 'ghost'],
  },
  size: {
    control: { type: 'select' },
    options: controlSizes,
  },
  mode: {
    control: { type: 'select' },
    options: ['single', 'multiple'],
  },
  vertical: { control: 'boolean' },
  disabled: { control: 'boolean' },
  label: { table: { disable: true } },
  loading: { table: { disable: true } },
};

export const ToggleGroupSingle = ToggleGroupTemplate.bind({});
ToggleGroupSingle.storyName = 'Single Selection';
ToggleGroupSingle.args = {
  ariaLabel: 'View mode',
  mode: 'single',
  size: 'md',
  variant: 'outline',
  vertical: false,
  disabled: false,
  value: 'grid',
  items: [
    { value: 'list', label: 'List' },
    { value: 'grid', label: 'Grid' },
    { value: 'kanban', label: 'Kanban' },
  ],
};
ToggleGroupSingle.argTypes = toggleGroupArgTypes;
ToggleGroupSingle.parameters = {
  docs: {
    description: {
      story:
        'Use when a single value must be chosen (radio semantics). Unlike `Tabs`, this does not switch a content panel — ' +
        'it stores a form/filter value. Keyboard: Arrow keys / Home / End.',
    },
  },
};

// Icon and text placed directly in the item, as an app writes it in its own markup.
export const ToggleGroupMarkup = () => {
  const group = document.createElement('div');
  group.className = 'isu-toggle-group';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'View mode');
  ['List', 'Grid'].forEach((label, index) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'isu-button isu-button-outline isu-button-sm isu-toggle-group-item';
    item.setAttribute('aria-pressed', String(index === 0));
    const icon = document.createElement('span');
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '☰';
    const text = document.createElement('span');
    text.textContent = label;
    item.append(icon, text);
    group.append(item);
  });
  return group;
};
ToggleGroupMarkup.storyName = 'Icons & Markup';

export const ToggleGroupMultiple = ToggleGroupTemplate.bind({});
ToggleGroupMultiple.storyName = 'Multiple Selection';
ToggleGroupMultiple.args = {
  ariaLabel: 'Text style',
  mode: 'multiple',
  size: 'md',
  variant: 'outline',
  vertical: false,
  disabled: false,
  values: ['bold'],
  items: [
    { value: 'bold', label: 'B' },
    { value: 'italic', label: 'I' },
    { value: 'underline', label: 'U' },
  ],
};
ToggleGroupMultiple.argTypes = toggleGroupArgTypes;

export const ToggleGroupVertical = ToggleGroupTemplate.bind({});
ToggleGroupVertical.storyName = 'Vertical';
ToggleGroupVertical.args = {
  ariaLabel: 'Density',
  mode: 'single',
  size: 'md',
  variant: 'outline',
  vertical: true,
  disabled: false,
  value: 'comfortable',
  items: [
    { value: 'compact', label: 'Compact' },
    { value: 'comfortable', label: 'Comfortable' },
    { value: 'spacious', label: 'Spacious' },
  ],
};
ToggleGroupVertical.argTypes = toggleGroupArgTypes;
