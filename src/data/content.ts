import type { HabitItem, JournalTicket, TimeOfDay } from '../types';

export const INITIAL_COMMUNITY_PINS: import('../types').CommunityPin[] = [
  {
    id: 'seed-pin-1',
    imageUrl: '/src/assets/images/pinboard_lrt_dusk_1795973319104.jpg',
    caption: 'Dusk through the LRT window heading back from class.',
    authorLabel: 'EDSA Rider',
    createdAt: '2026-11-29T17:10:00.000Z',
  },
  {
    id: 'seed-pin-2',
    imageUrl: '/src/assets/images/pinboard_jeepney_rain_1795973317948.jpg',
    caption: 'Warm streetlights after the evening rain along España.',
    authorLabel: 'Jeepney Passenger',
    createdAt: '2026-11-29T16:45:00.000Z',
  },
  {
    id: 'seed-pin-3',
    imageUrl: '/src/assets/images/pinboard_walkway_evening_1795973320560.jpg',
    caption: 'Taking the overpass slowly once the rush starts to fade.',
    authorLabel: 'Footbridge Walk',
    createdAt: '2026-11-29T15:30:00.000Z',
  },
  {
    id: 'seed-pin-4',
    imageUrl: '/src/assets/images/pinboard_desk_tea_1795973318020.jpg',
    caption: 'Home at last. Warm tea before touching any schoolwork.',
    authorLabel: 'UST Commuter',
    createdAt: '2026-11-29T14:20:00.000Z',
  },
];

export interface CorkboardNote {
  number: string;
  quote: string;
  author: string;
  variant: 'sky' | 'surface' | 'card';
  tilt: 'left' | 'right';
  isHeadline?: boolean;
}

export const CORKBOARD_NOTES: CorkboardNote[] = [
  {
    number: '#01',
    quote: "“You made it, that's enough for now.”",
    author: '— Anchor Note',
    variant: 'sky',
    tilt: 'left',
    isHeadline: true,
  },
  {
    number: '#02',
    quote: "“Drop your shoulders. The rush is over, and you're off the road.”",
    author: '— LRT-2 Commuter',
    variant: 'surface',
    tilt: 'right',
  },
  {
    number: '#03',
    quote: "“Surviving today's commute already counts as a win.”",
    author: '— Taft Ave Regular',
    variant: 'card',
    tilt: 'left',
  },
  {
    number: '#04',
    quote:
      "“You don't have to be productive the second you step through the door.”",
    author: '— Commonwealth Bus Rider',
    variant: 'surface',
    tilt: 'right',
  },
  {
    number: '#05',
    quote: "“Delayed trips don't mean you're falling behind in life.”",
    author: '— MRT-3 Northbound',
    variant: 'sky',
    tilt: 'left',
  },
  {
    number: '#06',
    quote: '“Take a deep breath—you made it back safely.”',
    author: '— UV Express Passenger',
    variant: 'card',
    tilt: 'right',
  },
  {
    number: '#07',
    quote: '“Drink a glass of water before opening your laptop tonight.”',
    author: '— Katipunan Jeep Rider',
    variant: 'sky',
    tilt: 'right',
  },
  {
    number: '#08',
    quote: '“It is okay to rest for twenty minutes before studying again.”',
    author: '— España Morning Commuter',
    variant: 'surface',
    tilt: 'left',
  },
  {
    number: '#09',
    quote: '“Even small moments of quiet count after a long ride.”',
    author: '— Cubao Transfer Regular',
    variant: 'card',
    tilt: 'left',
  },
];

export const TIME_OF_DAY_OPTIONS: TimeOfDay[] = [
  'Morning',
  'Afternoon',
  'Evening',
];

export const MOOD_OPTIONS = [
  { label: 'Steady / Content', emoji: '😌' },
  { label: 'Light / Okay', emoji: '🙂' },
  { label: 'Neutral / Flat', emoji: '😐' },
  { label: 'Stressed / Overwhelmed', emoji: '😫' },
  { label: 'Sad / Heavy', emoji: '😔' },
  { label: 'Wired / Restless', emoji: '⚡' },
] as const;

export const STRESS_LEVELS = [
  { level: 1, label: 'Calm and unbothered' },
  { level: 2, label: 'Mild background pressure' },
  { level: 3, label: 'Noticeable strain but manageable' },
  { level: 4, label: 'High pressure and stretched thin' },
  { level: 5, label: 'Overwhelmed or near burnout' },
] as const;

export const LIKERT_STATEMENTS = [
  {
    id: 1,
    text: 'Using public transportation today shaped how I felt emotionally when I arrived at my destination.',
    defaultValue: 4,
  },
  {
    id: 2,
    text: 'I can recognize specific emotions (like frustration, impatience, fatigue, or relief) triggered by my public transit ride.',
    defaultValue: 3,
  },
  {
    id: 3,
    text: 'I notice physical tension or mental drain from my commute before it carries over into the rest of my day.',
    defaultValue: 5,
  },
  {
    id: 4,
    text: "My feelings about today's commute are valid given the travel conditions, delays, or crowding I faced.",
    defaultValue: 4,
  },
  {
    id: 5,
    text: 'I have healthy ways to reset and validate my mental well-being after a draining or stressful commute.',
    defaultValue: 5,
  },
] as const;

export const JOURNAL_PROMPTS = [
  '“What is one small, oddly specific thing you noticed on your way back?”',
  "“What is the first comfortable thing you're going to do once you close this tab?”",
  '“What part of today\'s commute are you officially leaving behind right now?”',
  '“If today\'s trip had a weather forecast or soundtrack, what would it be?”',
];

export const INITIAL_JOURNAL_TICKETS: JournalTicket[] = [
  {
    id: 'ticket-0839',
    serial: '#PNP-0839',
    dateLabel: 'NOV 28, 2026',
    punchedAtLabel: 'Punched 8:15 PM',
    prompt:
      "What is the first comfortable thing you're going to do once you close this tab?",
    entryText:
      'Taking off my damp shoes, making warm calamansi tea, and sitting quietly without checking work messages for twenty minutes.',
  },
  {
    id: 'ticket-0834',
    serial: '#PNP-0834',
    dateLabel: 'NOV 26, 2026',
    punchedAtLabel: 'Punched 7:42 PM',
    prompt:
      'What is one small, oddly specific thing you noticed on your way back?',
    entryText:
      'A street vendor near Shaw Boulevard carefully covering his taho containers with a blue tarp before the rain started, smiling at everyone waiting.',
  },
  {
    id: 'ticket-0827',
    serial: '#PNP-0827',
    dateLabel: 'NOV 24, 2026',
    punchedAtLabel: 'Punched 9:03 PM',
    prompt:
      "What part of today's commute are you officially leaving behind right now?",
    entryText:
      "The feeling of rushing even when the bus wasn't moving. Leaving that urgency at the gate.",
  },
];

export interface FlashcardItem {
  id: string;
  title: string;
  icon: string;
  guidance: string;
  flippedHeaderLabel: string;
  defaultFlipped: boolean;
}

export const FLASHCARDS: FlashcardItem[] = [
  {
    id: 'nice',
    title: 'Nice!',
    icon: 'wb_sunny',
    guidance:
      'Glad the trip treated you well today! Take this good momentum and enjoy the rest of your day! A win is a win; change into something comfortable, grab some food and water, and rest up.',
    flippedHeaderLabel: 'NICE! • GUIDANCE',
    defaultFlipped: false,
  },
  {
    id: 'sure',
    title: 'Sure',
    icon: 'thumb_up',
    guidance:
      "Hey another trip checked off! It wasn't anything special, just done with, and that's enough for today. Breathe slowly and clock out of the stress. You made it back! Focus on that for now. Take 10 minutes for yourself before worrying about what to do next.",
    flippedHeaderLabel: 'SURE • GUIDANCE',
    defaultFlipped: false,
  },
  {
    id: 'mid',
    title: 'It was Mid',
    icon: 'cloud',
    guidance:
      "It wasn't terrible, but you sure are tired. Drop your shoulders and relax. Take 3 deep breaths and a good drink of water. Hey, it wasn't too bad! Wash your face or take a warm bath to wash away the commute off.",
    flippedHeaderLabel: 'IT WAS MID • GUIDANCE',
    defaultFlipped: false,
  },
  {
    id: 'overstimulating',
    title: 'Overstimulating',
    icon: 'thunderstorm',
    guidance:
      "Yikes! Too much load on your system. Go to your room and dim the lights. Take a quick nap and forget what's due just for a bit before jumping right into it. Step away for a bit, mute your phone for the next 10 minutes. Sit down and place both your feet on the floor and just breathe until the stress subsides.",
    flippedHeaderLabel: 'OVERSTIMULATING • GUIDANCE',
    defaultFlipped: true,
  },
];

export const BREATHING_PHASES = ['Inhale', 'Hold', 'Exhale', 'Hold'] as const;

export const MORNING_ROUTINE_STEPS = [
  'Take a breath at your desk before opening any emails and doing tasks.',
  'Freshen up in the restroom to cool off and reset before doing any tasks.',
  'Create a short but simple to-do list to organize yourself and take control of your morning.',
];

export const EVENING_ROUTINE_STEPS = [
  'Take a warm bath and change into comfortable clothes immediately after getting home to signal your brain that the workday is over.',
  'Sit or lie down for 5–10 minutes in dim light with no interruptions to let your eyes and ears recover after a stressful commute.',
  'Do a screen-free hobby or task like making coffee, playing guitar, or watering your plants to prevent bedrotting while keeping your mind at rest.',
];

export const INITIAL_HABITS: HabitItem[] = [
  {
    id: 'habit-1',
    label: 'Drop your bags and drop your shoulders',
    defaultChecked: false,
  },
  {
    id: 'habit-2',
    label: 'Check all valuables and your bag to make sure all items are complete',
    defaultChecked: false,
  },
  {
    id: 'habit-3',
    label:
      'Calm down using box method breathing (Inhale, Hold, Exhale, Hold — 4 seconds each)',
    defaultChecked: false,
  },
  {
    id: 'habit-4',
    label: 'Spend 5 minutes screen-free before doing anything else',
    defaultChecked: false,
  },
  {
    id: 'habit-5',
    label: 'Stretch your arms, hands, and neck to loosen up',
    defaultChecked: false,
  },
  {
    id: 'habit-6',
    label: 'Wash your face and freshen up in the bathroom',
    defaultChecked: false,
  },
  {
    id: 'habit-7',
    label: 'Drink a full glass of water',
    defaultChecked: false,
  },
  {
    id: 'habit-8',
    label:
      'Treat yourself to a comforting drink or snack after a long commute',
    defaultChecked: false,
  },
  {
    id: 'habit-9',
    label: 'Tidy your workspace or settle into a comfortable spot',
    defaultChecked: false,
  },
  {
    id: 'habit-10',
    label: 'Create a short and simple to-do list',
    defaultChecked: false,
  },
];
