import { createBreadcrumb } from './Navigation.js';

export default {
  title: 'Navigation/Site/Breadcrumb',
  id: 'components-navigation',
};

const BreadcrumbTemplate = ({ items }) => {
  return createBreadcrumb({ items });
};

export const SimpleBreadcrumb = BreadcrumbTemplate.bind({});
SimpleBreadcrumb.storyName = 'Default';
SimpleBreadcrumb.args = {
  items: [
    { label: 'Home', href: '/' },
    { label: 'Components', href: '/components' },
    { label: 'Navigation', href: '/components/navigation' },
    { label: 'Breadcrumb' }
  ],
};

export const ShortBreadcrumb = BreadcrumbTemplate.bind({});
ShortBreadcrumb.storyName = 'Short';
ShortBreadcrumb.args = {
  items: [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Settings' }
  ],
};

export const LongBreadcrumb = BreadcrumbTemplate.bind({});
LongBreadcrumb.storyName = 'Long';
LongBreadcrumb.args = {
  items: [
    { label: 'Home', href: '/' },
    { label: 'Academics', href: '/academics' },
    { label: 'Departments', href: '/academics/departments' },
    { label: 'Computer Science', href: '/academics/departments/cs' },
    { label: 'Courses', href: '/academics/departments/cs/courses' },
    { label: 'Advanced Programming' }
  ],
};
