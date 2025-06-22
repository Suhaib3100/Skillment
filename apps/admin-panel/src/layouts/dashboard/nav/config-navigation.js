// routes
import { PATH_DASHBOARD } from '../../../routes/paths';
// components
import Label from '../../../components/label';
import Iconify from '../../../components/iconify';
import SvgColor from '../../../components/svg-color';

// ----------------------------------------------------------------------

const icon = (name) => (
  <SvgColor src={`/assets/icons/navbar/${name}.svg`} sx={{ width: 1, height: 1 }} />
);

const ICONS = {
  blog: icon('ic_blog'),
  cart: icon('ic_cart'),
  chat: icon('ic_chat'),
  mail: icon('ic_mail'),
  user: icon('ic_user'),
  file: icon('ic_file'),
  lock: icon('ic_lock'),
  label: icon('ic_label'),
  blank: icon('ic_blank'),
  kanban: icon('ic_kanban'),
  folder: icon('ic_folder'),
  banking: icon('ic_banking'),
  booking: icon('ic_booking'),
  invoice: icon('ic_invoice'),
  calendar: icon('ic_calendar'),
  disabled: icon('ic_disabled'),
  external: icon('ic_external'),
  menuItem: icon('ic_menu_item'),
  ecommerce: icon('ic_ecommerce'),
  analytics: icon('ic_analytics'),
  dashboard: icon('ic_dashboard'),
};

const navConfig = [
  // DASHBOARD
  // ----------------------------------------------------------------------
  {
    subheader: 'Dashboard',
    items: [
      { 
        title: 'Overview', 
        path: PATH_DASHBOARD.general.app, 
        icon: ICONS.dashboard 
      },
      { 
        title: 'Analytics', 
        path: PATH_DASHBOARD.general.analytics, 
        icon: ICONS.analytics 
      },
    ],
  },

  // USER MANAGEMENT
  // ----------------------------------------------------------------------
  {
    subheader: 'User Management',
    items: [
      {
        title: 'Users',
        path: PATH_DASHBOARD.user.root,
        icon: ICONS.user,
        children: [
          { title: 'All Users', path: PATH_DASHBOARD.user.list },
          { title: 'Create User', path: PATH_DASHBOARD.user.new },
          { title: 'User Cards', path: PATH_DASHBOARD.user.cards },
        ],
      },
      {
        title: 'Organizations',
        path: '/dashboard/organizations',
        icon: ICONS.banking,
        children: [
          { title: 'All Organizations', path: '/dashboard/organizations/list' },
          { title: 'Create Organization', path: '/dashboard/organizations/new' },
          { title: 'Subscriptions', path: '/dashboard/organizations/subscriptions' },
        ],
      },
      {
        title: 'Team Members',
        path: '/dashboard/team-members',
        icon: ICONS.user,
        children: [
          { title: 'All Team Members', path: '/dashboard/team-members/list' },
          { title: 'Pending Invitations', path: '/dashboard/team-members/pending' },
          { title: 'Invite New Member', path: '/dashboard/team-members/invite' },
        ],
      },
    ],
  },

  // ASSESSMENT MANAGEMENT
  // ----------------------------------------------------------------------
  {
    subheader: 'Assessment Management',
    items: [
      {
        title: 'Assessments',
        path: '/dashboard/assessments',
        icon: ICONS.file,
        children: [
          { title: 'All Assessments', path: '/dashboard/assessments/list' },
          { title: 'Create Assessment', path: '/dashboard/assessments/new' },
          { title: 'Assessment Analytics', path: '/dashboard/assessments/analytics' },
        ],
      },
      {
        title: 'Questions',
        path: '/dashboard/questions',
        icon: ICONS.file,
        children: [
          { title: 'Question Bank', path: '/dashboard/questions/bank' },
          { title: 'Create Question', path: '/dashboard/questions/new' },
          { title: 'Question Categories', path: '/dashboard/questions/categories' },
        ],
      },
      {
        title: 'Candidates',
        path: '/dashboard/candidates',
        icon: ICONS.user,
        children: [
          { title: 'All Candidates', path: '/dashboard/candidates/list' },
          { title: 'Candidate Scores', path: '/dashboard/candidates/scores' },
          { title: 'Invite Candidates', path: '/dashboard/candidates/invite' },
        ],
      },
    ],
  },

  // PARTICIPANT MANAGEMENT
  // ----------------------------------------------------------------------
  {
    subheader: 'Participant Management',
    items: [
      {
        title: 'Participants',
        path: '/dashboard/participants',
        icon: ICONS.user,
        children: [
          { title: 'All Participants', path: '/dashboard/participants/list' },
          { title: 'Create Participant', path: '/dashboard/participants/new' },
          { title: 'Participant Scores', path: '/dashboard/participants/scores' },
        ],
      },
      {
        title: 'Activity Logs',
        path: '/dashboard/activity-logs',
        icon: ICONS.calendar,
        children: [
          { title: 'All Activities', path: '/dashboard/activity-logs/list' },
          { title: 'User Activities', path: '/dashboard/activity-logs/users' },
          { title: 'System Activities', path: '/dashboard/activity-logs/system' },
        ],
      },
    ],
  },

  // COMMUNICATION
  // ----------------------------------------------------------------------
  {
    subheader: 'Communication',
    items: [
      {
        title: 'Email Management',
        path: PATH_DASHBOARD.mail.root,
        icon: ICONS.mail,
        info: <Label color="error">+99</Label>,
        children: [
          { title: 'All Emails', path: PATH_DASHBOARD.mail.all },
          { title: 'Email Templates', path: '/dashboard/emails/templates' },
          { title: 'Email Analytics', path: '/dashboard/emails/analytics' },
          { title: 'Send Bulk Email', path: '/dashboard/emails/bulk' },
        ],
      },
      {
        title: 'Notifications',
        path: '/dashboard/notifications',
        icon: ICONS.chat,
        children: [
          { title: 'System Notifications', path: '/dashboard/notifications/system' },
          { title: 'User Notifications', path: '/dashboard/notifications/users' },
          { title: 'Notification Settings', path: '/dashboard/notifications/settings' },
        ],
      },
    ],
  },

  // FINANCIAL MANAGEMENT
  // ----------------------------------------------------------------------
  {
    subheader: 'Financial Management',
    items: [
      {
        title: 'Payments',
        path: PATH_DASHBOARD.invoice.root,
        icon: ICONS.invoice,
        children: [
          { title: 'All Payments', path: PATH_DASHBOARD.invoice.list },
          { title: 'Payment Analytics', path: '/dashboard/payments/analytics' },
          { title: 'Refunds', path: '/dashboard/payments/refunds' },
        ],
      },
      {
        title: 'Subscriptions',
        path: '/dashboard/subscriptions',
        icon: ICONS.banking,
        children: [
          { title: 'Active Subscriptions', path: '/dashboard/subscriptions/active' },
          { title: 'Expired Subscriptions', path: '/dashboard/subscriptions/expired' },
          { title: 'Subscription Plans', path: '/dashboard/subscriptions/plans' },
        ],
      },
    ],
  },

  // SYSTEM MANAGEMENT
  // ----------------------------------------------------------------------
  {
    subheader: 'System Management',
    items: [
      {
        title: 'Sessions',
        path: '/dashboard/sessions',
        icon: ICONS.lock,
        children: [
          { title: 'Active Sessions', path: '/dashboard/sessions/active' },
          { title: 'Session History', path: '/dashboard/sessions/history' },
          { title: 'Terminate Sessions', path: '/dashboard/sessions/terminate' },
        ],
      },
      {
        title: 'Verification Tokens',
        path: '/dashboard/verification-tokens',
        icon: ICONS.lock,
        children: [
          { title: 'All Tokens', path: '/dashboard/verification-tokens/list' },
          { title: 'Expired Tokens', path: '/dashboard/verification-tokens/expired' },
        ],
      },
      {
        title: 'System Settings',
        path: '/dashboard/settings',
        icon: ICONS.menuItem,
        children: [
          { title: 'General Settings', path: '/dashboard/settings/general' },
          { title: 'Email Settings', path: '/dashboard/settings/email' },
          { title: 'Security Settings', path: '/dashboard/settings/security' },
          { title: 'Backup & Restore', path: '/dashboard/settings/backup' },
        ],
      },
    ],
  },

  // REPORTS & ANALYTICS
  // ----------------------------------------------------------------------
  {
    subheader: 'Reports & Analytics',
    items: [
      {
        title: 'Reports',
        path: '/dashboard/reports',
        icon: ICONS.analytics,
        children: [
          { title: 'User Reports', path: '/dashboard/reports/users' },
          { title: 'Assessment Reports', path: '/dashboard/reports/assessments' },
          { title: 'Financial Reports', path: '/dashboard/reports/financial' },
          { title: 'System Reports', path: '/dashboard/reports/system' },
        ],
      },
      {
        title: 'Data Export',
        path: '/dashboard/data-export',
        icon: ICONS.file,
        children: [
          { title: 'Export Users', path: '/dashboard/data-export/users' },
          { title: 'Export Assessments', path: '/dashboard/data-export/assessments' },
          { title: 'Export Analytics', path: '/dashboard/data-export/analytics' },
        ],
      },
    ],
  },

  // TOOLS & UTILITIES
  // ----------------------------------------------------------------------
  {
    subheader: 'Tools & Utilities',
    items: [
      {
        title: 'File Manager',
        path: PATH_DASHBOARD.fileManager,
        icon: ICONS.folder,
      },
      {
        title: 'Calendar',
        path: PATH_DASHBOARD.calendar,
        icon: ICONS.calendar,
      },
      {
        title: 'Kanban',
        path: PATH_DASHBOARD.kanban,
        icon: ICONS.kanban,
      },
      {
        title: 'Blank Page',
        path: PATH_DASHBOARD.blank,
        icon: ICONS.blank,
      },
    ],
  },
];

export default navConfig;
