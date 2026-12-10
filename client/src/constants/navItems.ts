export interface NavItem {
  label: string;
  path: string;
  adminOnly: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/', adminOnly: false },
  { label: 'Projects', path: '/projects', adminOnly: false },
  { label: 'Holidays', path: '/holidays', adminOnly: false },
  { label: 'My leave', path: '/leave', adminOnly: false },
  { label: 'Leave approvals', path: '/leave/approvals', adminOnly: true },
  { label: 'Notifications', path: '/notifications', adminOnly: false },
  { label: 'Departments', path: '/departments', adminOnly: true },
  { label: 'Designations', path: '/designations', adminOnly: true },
  { label: 'Categories', path: '/categories', adminOnly: false },
  { label: 'Tags', path: '/tags', adminOnly: false },
  { label: 'Teams', path: '/teams', adminOnly: false },
  { label: 'Skills', path: '/skills', adminOnly: false },
  { label: 'Locations', path: '/locations', adminOnly: false },
  { label: 'Vendors', path: '/vendors', adminOnly: false },
  { label: 'Products', path: '/products', adminOnly: false },
  { label: 'Announcements', path: '/announcements', adminOnly: false },
  { label: 'Faqs', path: '/faqs', adminOnly: false },
];
