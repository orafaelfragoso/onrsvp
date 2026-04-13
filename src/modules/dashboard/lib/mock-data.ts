export const overviewMetrics = [
  {
    label: 'Live Events',
    value: '12',
    delta: '+3 this month',
    note: 'Across launch dinners, showcases, and private previews.',
  },
  {
    label: 'Guests Invited',
    value: '1,482',
    delta: '+18.4%',
    note: 'Invite volume compared with previous campaign window.',
  },
  {
    label: 'Response Rate',
    value: '74%',
    delta: '+6.2 pts',
    note: 'Average RSVP completion across all active events.',
  },
  {
    label: 'Waitlist Pressure',
    value: '128',
    delta: '4 full events',
    note: 'Guests currently waiting on limited-capacity activations.',
  },
] as const

export const monthlyAttendance = [
  { month: 'Jan', invited: 180, confirmed: 122 },
  { month: 'Feb', invited: 210, confirmed: 151 },
  { month: 'Mar', invited: 260, confirmed: 192 },
  { month: 'Apr', invited: 320, confirmed: 236 },
  { month: 'May', invited: 360, confirmed: 281 },
  { month: 'Jun', invited: 410, confirmed: 308 },
] as const

export const responseMix = [
  { name: 'confirmed', label: 'Confirmed', value: 308 },
  { name: 'pending', label: 'Pending', value: 74 },
  { name: 'declined', label: 'Declined', value: 28 },
] as const

export const responseTrend = [
  { week: 'W1', confirmations: 42, declines: 8 },
  { week: 'W2', confirmations: 58, declines: 11 },
  { week: 'W3', confirmations: 67, declines: 9 },
  { week: 'W4', confirmations: 79, declines: 12 },
  { week: 'W5', confirmations: 62, declines: 7 },
] as const

export const events = [
  {
    id: 'evt_summit',
    name: 'Spring Partner Summit',
    date: 'Apr 27',
    location: 'Sao Paulo',
    status: 'On track',
    guests: 240,
    capacity: 280,
    rsvpRate: '81%',
  },
  {
    id: 'evt_garden',
    name: 'Garden Preview Dinner',
    date: 'May 02',
    location: 'Rio de Janeiro',
    status: 'Nearly full',
    guests: 116,
    capacity: 120,
    rsvpRate: '92%',
  },
  {
    id: 'evt_showcase',
    name: 'Investor Product Showcase',
    date: 'May 09',
    location: 'Remote + Hybrid',
    status: 'Open',
    guests: 188,
    capacity: 260,
    rsvpRate: '63%',
  },
  {
    id: 'evt_afterhours',
    name: 'After Hours Mixer',
    date: 'May 18',
    location: 'Curitiba',
    status: 'Needs push',
    guests: 52,
    capacity: 110,
    rsvpRate: '47%',
  },
] as const

export const upcomingMoments = [
  {
    title: 'Final menu approval',
    subtitle: 'Garden Preview Dinner',
    due: 'Tomorrow',
  },
  {
    title: 'VIP reminder campaign',
    subtitle: 'Spring Partner Summit',
    due: 'In 2 days',
  },
  {
    title: 'Venue load-in review',
    subtitle: 'Investor Product Showcase',
    due: 'Friday',
  },
] as const

export const rsvpActivity = [
  {
    guest: 'Camila Rocha',
    response: 'Confirmed',
    channel: 'Invite link',
    event: 'Garden Preview Dinner',
    time: '5 min ago',
  },
  {
    guest: 'Lucas Pereira',
    response: 'Pending',
    channel: 'Manual import',
    event: 'Investor Product Showcase',
    time: '17 min ago',
  },
  {
    guest: 'Marina Costa',
    response: 'Declined',
    channel: 'Reminder email',
    event: 'Spring Partner Summit',
    time: '44 min ago',
  },
  {
    guest: 'Thiago Ramos',
    response: 'Confirmed',
    channel: 'Admin override',
    event: 'After Hours Mixer',
    time: '1 hr ago',
  },
] as const

export const activityLogs = [
  {
    actor: 'Alex Morgan',
    action: 'Updated capacity',
    target: 'Garden Preview Dinner',
    time: '8 min ago',
    tone: 'Change',
  },
  {
    actor: 'System',
    action: 'Triggered reminder batch',
    target: 'Spring Partner Summit',
    time: '25 min ago',
    tone: 'Automation',
  },
  {
    actor: 'Maya Chen',
    action: 'Imported 38 guests',
    target: 'Investor Product Showcase',
    time: '52 min ago',
    tone: 'Import',
  },
  {
    actor: 'System',
    action: 'Waitlist threshold reached',
    target: 'Garden Preview Dinner',
    time: '2 hrs ago',
    tone: 'Alert',
  },
] as const
