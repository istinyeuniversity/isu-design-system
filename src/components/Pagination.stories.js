import { controlSizes } from '../js/control-size.js';
import { currentLocale } from '../js/config.js';
import { createPagination } from './Navigation.js';

export default {
  title: 'Navigation/Pagination',
  id: 'components-navigation',
  argTypes: { size: { control: 'select', options: controlSizes } },
};

const PaginationTemplate = args => createPagination(args);

export const PaginationStart = PaginationTemplate.bind({});
PaginationStart.storyName = 'First Page';
PaginationStart.args = {
  current: 1,
  total: 10,
  showPrevNext: true,
};

export const PaginationMiddle = PaginationTemplate.bind({});
PaginationMiddle.storyName = 'Middle Page';
PaginationMiddle.args = {
  current: 5,
  total: 10,
  showPrevNext: true,
};

export const PaginationEnd = PaginationTemplate.bind({});
PaginationEnd.storyName = 'Last Page';
PaginationEnd.args = {
  current: 10,
  total: 10,
  showPrevNext: true,
};

export const PaginationLarge = PaginationTemplate.bind({});
PaginationLarge.storyName = 'Large';
PaginationLarge.args = {
  current: 15,
  total: 50,
  showPrevNext: true,
};

export const PaginationSmall = PaginationTemplate.bind({});
PaginationSmall.storyName = 'Small';
PaginationSmall.args = {
  current: 2,
  total: 5,
  showPrevNext: true,
};

export const PaginationWithoutControls = PaginationTemplate.bind({});
PaginationWithoutControls.storyName = 'Without Controls';
PaginationWithoutControls.args = {
  current: 3,
  total: 8,
  showPrevNext: false,
};

export const Sizes = () => {
  const host = document.createElement('div');
  const label = currentLocale('tr') === 'en' ? 'Page' : 'Sayfa';
  for (const size of controlSizes) {
    const name = size.toUpperCase();
    const title = document.createElement('strong');
    title.textContent = name;
    host.append(title, createPagination({ size, current: 2, total: 3, ariaLabel: label + ' ' + name }));
  }
  return host;
};

export const Responsive = () => {
  const pager = createPagination({ current: 5, total: 12, size: 'md' });
  pager.classList.add('lg:pointer-fine:isu-control-xs');
  return pager;
};
