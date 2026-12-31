import { createPagination } from './Navigation.js';

export default {
  title: 'Navigation/Pagination',
  id: 'components-navigation',
};

const PaginationTemplate = ({ current, total, showPrevNext }) => {
  return createPagination({ current, total, showPrevNext });
};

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
