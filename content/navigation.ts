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
    route: '/#work',
  },
  {
    index: 2,
    num: '03',
    label: 'HOW I WORK',
    href: '/#how-i-work',
    sectionId: 'how-i-work',
    route: '/#how-i-work',
  },
  {
    index: 3,
    num: '04',
    label: 'WHY ME',
    href: '/#about',
    sectionId: 'about',
    route: '/',
  },
  {
    index: 4,
    num: '05',
    label: 'CONTACT',
    href: '/#contact',
    sectionId: 'contact',
    route: '/#contact',
  },
];
