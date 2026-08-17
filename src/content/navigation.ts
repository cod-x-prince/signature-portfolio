export interface NavItem {
  label: string;
  path: string;
  num: string;
}

export const navItems: NavItem[] = [
  { label: 'WORK', path: '/work', num: '01' },
  { label: 'METHOD', path: '/method', num: '02' },
  { label: 'ABOUT', path: '/about', num: '03' },
  { label: 'CONTACT', path: '/contact', num: '04' },
];
