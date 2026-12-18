import { createNavBar } from './Navigation.js';

export default {
  title: 'Navigation/Navbar',
  id: 'components-navigation',
};

const NavbarTemplate = ({ brand, links }) => {
  return createNavBar({ brand, links });
};

export const BasicNavbar = NavbarTemplate.bind({});
BasicNavbar.args = {
  brand: 'ISU Design System',
  links: [
    { label: 'Home', href: '/', active: true },
    { label: 'Components', href: '/components' },
    { label: 'Documentation', href: '/docs' },
    { label: 'About', href: '/about' }
  ],
};

export const NavbarWithManyLinks = NavbarTemplate.bind({});
NavbarWithManyLinks.args = {
  brand: 'University Portal',
  links: [
    { label: 'Dashboard', href: '/dashboard', active: true },
    { label: 'Courses', href: '/courses' },
    { label: 'Grades', href: '/grades' },
    { label: 'Schedule', href: '/schedule' },
    { label: 'Resources', href: '/resources' },
    { label: 'Support', href: '/support' }
  ],
};

export const SimpleNavbar = NavbarTemplate.bind({});
SimpleNavbar.args = {
  brand: 'Student Portal',
  links: [
    { label: 'Home', href: '/', active: true },
    { label: 'Profile', href: '/profile' },
    { label: 'Logout', href: '/logout' }
  ],
};
