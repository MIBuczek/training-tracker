export type MockView = 'login' | 'client' | 'profile' | 'details' | 'coach' | 'group';

export const mockViews: { id: MockView }[] = [
  { id: 'login' },
  { id: 'client' },
  { id: 'profile' },
  { id: 'details' },
  { id: 'coach' },
  { id: 'group' },
];

export const mockGroups = [
  { name: 'Motylki', color: '#8050b5' },
  { name: 'Fit Matki', color: '#b43b72' },
  { name: 'Stokrotki', color: '#967011' },
  { name: 'Testosteron', color: '#354d83' },
  { name: 'Leśne Melepety', color: '#3f7634' },
  { name: 'Forma', color: '#b85d19' },
];

export const mockMembers = [
  {
    initials: 'AN',
    name: 'Anna Nowak',
    status: 'ACTIVE',
    packageRemaining: '6 / 8',
    packageExpiry: '30.06.2027',
    invitationStatus: 'Aktywne konto',
  },
  {
    initials: 'KN',
    name: 'Katarzyna Nowak',
    status: 'PAUSED',
    packageRemaining: '4 / 8',
    packageExpiry: '15.05.2027',
    invitationStatus: 'Aktywne konto',
  },
  {
    initials: 'MW',
    name: 'Marta Wiśniewska',
    status: 'ACTIVE',
    packageRemaining: '0 / 8 (brak pokrycia)',
    packageExpiry: '—',
    invitationStatus: 'Wysłano e-mail (wygasa za 5 dni)',
  },
];

export const mockCalendarEvents: Record<
  number,
  { group: string; color: string; time: string; absent?: boolean }[]
> = {
  4: [{ group: 'Fit Matki', color: '#b43b72', time: '18:15' }],
  6: [{ group: 'Fit Matki', color: '#b43b72', time: '18:15' }],
  11: [{ group: 'Fit Matki', color: '#b43b72', time: '18:15' }],
  13: [{ group: 'Fit Matki', color: '#b43b72', time: '18:15', absent: true }],
  18: [{ group: 'Fit Matki', color: '#b43b72', time: '18:15' }],
  20: [{ group: 'Stokrotki', color: '#967011', time: '19:15' }],
};

export const mockCoachSessions = [
  { time: '17:10', group: 'Motylki', color: '#8050b5', capacity: 4, booked: 3, covered: true },
  { time: '18:15', group: 'Fit Matki', color: '#b43b72', capacity: 6, booked: 5, covered: false },
  { time: '19:15', group: 'Stokrotki', color: '#967011', capacity: 6, booked: 6, covered: true },
];
