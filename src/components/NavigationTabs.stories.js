import { createTabs } from './Navigation.js';

export default {
  title: 'Navigation/Tabs',
  id: 'components-navigation',
};

const TabsTemplate = ({ tabs, activeTab }) => {
  return createTabs({ tabs, activeTab });
};

export const BasicTabs = TabsTemplate.bind({});
BasicTabs.args = {
  tabs: [
    { label: 'Overview', content: 'This is the overview tab content.' },
    { label: 'Details', content: 'Here are the detailed information.' },
    { label: 'Settings', content: 'Configure your preferences here.' }
  ],
  activeTab: 0,
};

export const TabsSecondActive = TabsTemplate.bind({});
TabsSecondActive.args = {
  tabs: [
    { label: 'Profile', content: 'User profile information.' },
    { label: 'Security', content: 'Security settings and options.' },
    { label: 'Notifications', content: 'Notification preferences.' }
  ],
  activeTab: 1,
};

export const ManyTabs = TabsTemplate.bind({});
ManyTabs.args = {
  tabs: [
    { label: 'General', content: 'General settings.' },
    { label: 'Account', content: 'Account information.' },
    { label: 'Privacy', content: 'Privacy settings.' },
    { label: 'Notifications', content: 'Notification settings.' },
    { label: 'Billing', content: 'Billing information.' }
  ],
  activeTab: 0,
};
