export const queryKeys = {
  auth: { me: ['auth', 'me'] as const },
  users: {
    list: (f?: object) => ['users', 'list', f] as const,
    detail: (id: string) => ['users', 'detail', id] as const,
  },
  roles: {
    list: ['roles', 'list'] as const,
    detail: (id: string) => ['roles', 'detail', id] as const,
  },
  permissions: {
    list: (f?: object) => ['permissions', 'list', f] as const,
    modules: ['permissions', 'modules'] as const,
  },
  regions: {
    list: (f?: object) => ['regions', 'list', f] as const,
    detail: (id: string) => ['regions', 'detail', id] as const,
  },
  districts: {
    list: (f?: object) => ['districts', 'list', f] as const,
    detail: (id: string) => ['districts', 'detail', id] as const,
  },
  assemblies: {
    list: (f?: object) => ['assemblies', 'list', f] as const,
    detail: (id: string) => ['assemblies', 'detail', id] as const,
  },
  preachingPoints: {
    list: (f?: object) => ['preachingPoints', 'list', f] as const,
    detail: (id: string) => ['preachingPoints', 'detail', id] as const,
  },
  members: {
    list: (f?: object) => ['members', 'list', f] as const,
    detail: (id: string) => ['members', 'detail', id] as const,
    history: (id: string) => ['members', 'history', id] as const,
  },
  pastors: {
    list: (f?: object) => ['pastors', 'list', f] as const,
    detail: (id: string) => ['pastors', 'detail', id] as const,
  },
  assignments: {
    list: (f?: object) => ['assignments', 'list', f] as const,
    detail: (id: string) => ['assignments', 'detail', id] as const,
  },
  ministries: {
    list: (f?: object) => ['ministries', 'list', f] as const,
    detail: (id: string) => ['ministries', 'detail', id] as const,
    stats: (id: string) => ['ministries', 'stats', id] as const,
  },
  transfers: {
    list: (f?: object) => ['transfers', 'list', f] as const,
    detail: (id: string) => ['transfers', 'detail', id] as const,
  },
  announcements: {
    list: (f?: object) => ['announcements', 'list', f] as const,
    detail: (id: string) => ['announcements', 'detail', id] as const,
  },
  news: {
    list: (f?: object) => ['news', 'list', f] as const,
    detail: (id: string) => ['news', 'detail', id] as const,
  },
  circulars: {
    list: (f?: object) => ['circulars', 'list', f] as const,
    detail: (id: string) => ['circulars', 'detail', id] as const,
  },
  events: {
    list: (f?: object) => ['events', 'list', f] as const,
    detail: (id: string) => ['events', 'detail', id] as const,
  },
  notifications: {
    list: (f?: object) => ['notifications', 'list', f] as const,
    unreadCount: ['notifications', 'unread-count'] as const,
  },
  auditLogs: { list: (f?: object) => ['auditLogs', 'list', f] as const },
  userReports: {
    list:   (f?: object) => ['userReports', 'list', f] as const,
    stats:  ['userReports', 'stats'] as const,
    detail: (id: string) => ['userReports', 'detail', id] as const,
  },
  errorLogs: {
    list:  (f?: object) => ['errorLogs', 'list', f] as const,
    stats: ['errorLogs', 'stats'] as const,
  },
  tenants: {
    me: ['tenants', 'me'] as const,
    usage: ['tenants', 'usage'] as const,
    settings: ['tenants', 'settings'] as const,
  },
  billing: {
    plans: ['billing', 'plans'] as const,
    subscription: ['billing', 'subscription'] as const,
  },
  statistics: {
    dashboard: ['statistics', 'dashboard'] as const,
    byRegion: ['statistics', 'byRegion'] as const,
    byDistrict: (f?: object) => ['statistics', 'byDistrict', f] as const,
    byAssembly: (f?: object) => ['statistics', 'byAssembly', f] as const,
    byMinistry: (f?: object) => ['statistics', 'byMinistry', f] as const,
    evolution: (f?: object) => ['statistics', 'evolution', f] as const,
    geolocalized: (f?: object) => ['statistics', 'geo', f] as const,
  },
  donations: {
    list: (f?: object) => ['donations', 'list', f] as const,
    detail: (id: string) => ['donations', 'detail', id] as const,
  },
  conversations: {
    list: ['conversations', 'list'] as const,
    detail: (id: string) => ['conversations', 'detail', id] as const,
    messages: (id: string) => ['conversations', 'messages', id] as const,
  },
  donationStats: (f?: object) => ['statistics', 'donations', f] as const,
  newVisitors: {
    list: (f?: object) => ['newVisitors', 'list', f] as const,
    detail: (id: string) => ['newVisitors', 'detail', id] as const,
  },
  shop: {
    products: (f?: object) => ['shop', 'products', f] as const,
    product: (id: string) => ['shop', 'product', id] as const,
    orders: (f?: object) => ['shop', 'orders', f] as const,
    order: (id: string) => ['shop', 'order', id] as const,
  },
  souls: {
    list:    (f?: object) => ['souls', 'list', f] as const,
    detail:  (id: string) => ['souls', 'detail', id] as const,
    kpis:    ['souls', 'kpis'] as const,
    alerts:  ['souls', 'alerts'] as const,
    followups: (id: string) => ['souls', 'followups', id] as const,
    attendance: (id: string) => ['souls', 'attendance', id] as const,
    journey: (id: string) => ['souls', 'journey', id] as const,
  },
  familiesOfDisciples: {
    list:   (f?: object) => ['fd', 'list', f] as const,
    detail: (id: string) => ['fd', 'detail', id] as const,
    souls:  (id: string) => ['fd', 'souls', id] as const,
    makers: (id: string) => ['fd', 'makers', id] as const,
    kpis:   (id: string) => ['fd', 'kpis', id] as const,
  },
  discipleMakers: {
    list:   (f?: object) => ['dm', 'list', f] as const,
    detail: (id: string) => ['dm', 'detail', id] as const,
    souls:  (id: string) => ['dm', 'souls', id] as const,
    kpis:   (id: string) => ['dm', 'kpis', id] as const,
  },
  soulAttendance: {
    list:  (f?: object) => ['soulAttendance', 'list', f] as const,
    stats: ['soulAttendance', 'stats'] as const,
  },
  consolidationJourneys: {
    templates: (f?: object) => ['journeyTemplates', 'list', f] as const,
    template:  (id: string) => ['journeyTemplates', 'detail', id] as const,
  },
  recoveryCases: {
    list:   (f?: object) => ['recoveryCases', 'list', f] as const,
    detail: (id: string) => ['recoveryCases', 'detail', id] as const,
  },
  followUpTasks: {
    list: (f?: object) => ['followUpTasks', 'list', f] as const,
  },
  consolidationReports: {
    weekly:  ['consolidationReports', 'weekly'] as const,
    growth:  ['consolidationReports', 'growth'] as const,
    losses:  ['consolidationReports', 'losses'] as const,
    byFd:    (id: string) => ['consolidationReports', 'byFd', id] as const,
    byMaker: (id: string) => ['consolidationReports', 'byMaker', id] as const,
  },
  publicCampaigns: {
    list:        (f?: object) => ['publicCampaigns', 'list', f] as const,
    overview:    ['publicCampaigns', 'overview'] as const,
    detail:      (id: string) => ['publicCampaigns', 'detail', id] as const,
    links:       (id: string) => ['publicCampaigns', 'links', id] as const,
    submissions: (id: string, f?: object) => ['publicCampaigns', 'submissions', id, f] as const,
    analytics:   (id: string) => ['publicCampaigns', 'analytics', id] as const,
  },
  live: {
    channels:    (f?: object) => ['live', 'channels', f] as const,
    channel:     (id: string) => ['live', 'channel', id] as const,
    services:    (f?: object) => ['live', 'services', f] as const,
    service:     (id: string) => ['live', 'service', id] as const,
    chat:        (id: string, since?: string) => ['live', 'chat', id, since] as const,
    prayers:     (id: string, f?: object) => ['live', 'prayers', id, f] as const,
    moments:     (id: string) => ['live', 'moments', id] as const,
    analytics:   (id: string) => ['live', 'analytics', id] as const,
    hosts:       (id: string) => ['live', 'hosts', id] as const,
    replays:     (f?: object) => ['live', 'replays', f] as const,
    replay:      (id: string) => ['live', 'replay', id] as const,
    publicService: (slug: string) => ['live', 'public', slug] as const,
    publicChat:    (slug: string, since?: string) => ['live', 'publicChat', slug, since] as const,
  },
} as const;