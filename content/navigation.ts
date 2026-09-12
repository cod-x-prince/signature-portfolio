export interface EditorialNavItem {
  index: number;
  num: string;
  label: string;
  href: string;
  sectionId: string;
  route: string;
}

export const editorialNavItems: EditorialNavItem[] = [
  {
    index: 0,
    num: '01',
    label: 'ABOUT',
    href: '/#intro',
    sectionId: 'intro',
    route: '/',
  },
  {
    index: 1,
    num: '02',
    label: 'WORK',
    href: '/#work',
    sectionId: 'work',
    route: '/work',
  },
  {
    index: 2,
    num: '03',
    label: "WHO IT'S FOR",
    href: '/#for',
    sectionId: 'for',
    route: '/',
  },
  {
    index: 3,
    num: '04',
    label: 'HOW I WORK',
    href: '/#method',
    sectionId: 'method',
    route: '/method',
  },
  {
    index: 4,
    num: '05',
    label: 'WHY ME',
    href: '/#about',
    sectionId: 'about',
    route: '/about',
  },
  {
    index: 5,
    num: '06',
    label: 'CONTACT',
    href: '/#contact',
    sectionId: 'contact',
    route: '/contact',
  },
];

export interface NavItem {
  label: string;
  path: string;
  num: string;
}

export const navItems: NavItem[] = editorialNavItems.map((item) => ({
  label: item.label,
  path: item.route,
  num: item.num,
}));
