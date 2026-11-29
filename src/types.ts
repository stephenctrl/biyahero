export type RoutePath = '/' | '/check-in' | '/journal' | '/activities' | '/about';

export type TimeOfDay = 'Morning' | 'Afternoon' | 'Evening';

export interface CheckInEntry {
  id: string;
  timeOfDay: TimeOfDay;
  mood: string;
  moodNote: string;
  stressLevel: number;
  stressDriver: string;
  likertScores: Record<number, number>;
  savedAt: string;
}

export interface JournalTicket {
  id: string;
  serial: string;
  dateLabel: string;
  punchedAtLabel: string;
  prompt: string;
  entryText: string;
}

export interface HabitItem {
  id: string;
  label: string;
  defaultChecked: boolean;
}

export interface CommunityPin {
  id: string;
  imageUrl: string;
  caption: string;
  authorLabel: string;
  createdAt: string;
}

export interface CommunityNote {
  id: string;
  quote: string;
  author: string;
  variant: 'sky' | 'surface' | 'card';
  tilt: 'left' | 'right';
  isHeadline?: boolean;
  createdAt?: string;
}
