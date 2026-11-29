import React from 'react';
import { CommunityCorkboard } from '../components/CommunityCorkboard';
import { CommunityImagePinboard } from '../components/CommunityImagePinboard';
import { SITE_CONFIG } from '../config/siteConfig';
import type { RoutePath } from '../types';

interface HomePageProps {
  onNavigate: (path: RoutePath) => void;
}

const NEXT_STOP_CARDS: {
  path: RoutePath;
  icon: string;
  title: string;
  description: string;
}[] = [
  {
    path: '/check-in',
    icon: 'psychology_alt',
    title: 'Mental Health Check-In',
    description:
      'Log your current mood, rate your post-commute stress from 1 to 5, and validate what your body just endured.',
  },
  {
    path: '/journal',
    icon: 'confirmation_number',
    title: 'Digital Journal (“Exit Pass”)',
    description:
      'Write a brief reflection on a vintage Philippine transit ticket and punch it as completed to close out your trip.',
  },
  {
    path: '/activities',
    icon: 'self_improvement',
    title: 'Stress-Relief Activities & Self-Care',
    description:
      'Flip calming flashcards, follow a 4-4-4-4 box breathing guide, and check off 10 gentle grounding habits.',
  },
  {
    path: '/about',
    icon: 'menu_book',
    title: 'About Us',
    description: `Read why ${SITE_CONFIG.title} exists, how the Philippine transit crisis affects mental health, and why recovery matters.`,
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const handleLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: RoutePath
  ) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <>
      {/* Hero Section */}
      <section className="max-w-6xl w-full mx-auto px-4 md:px-8 pt-8 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="inline-flex items-center gap-1.5 self-start px-4 py-1.5 rounded-full bg-sky-blue text-on-sky-blue">
              <span
                className="material-symbols-outlined text-[16px]"
                aria-hidden="true"
              >
                spa
              </span>
              <span className="font-label text-label-sm">
                {SITE_CONFIG.tagline}
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              {SITE_CONFIG.title}
            </h1>

            <div className="flex flex-col gap-4 max-w-prose">
              <p className="font-headline text-headline-md text-secondary text-balance">
                How was your commute today?
              </p>

              <p className="font-body text-body-lg text-on-surface text-pretty">
                Commuting in the Philippines can be exhausting, especially for
                students who have to travel to and from school almost every day.
                Sometimes the journey itself is already tiring before the actual
                school day even begins.
              </p>

              <p className="font-body text-body-lg text-on-surface text-pretty">
                <strong className="font-semibold text-primary">
                  Biyahero: Rest Stop
                </strong>{' '}
                is a space where commuters can take some time for themselves
                after a long journey. Here, you can check in on how you&apos;re
                feeling or write about what happened during your commute. There
                are also simple activities that can help you relax and recover
                from a tiring day.
              </p>

              <p className="border-l-2 border-secondary pl-4 font-body text-body-lg font-medium text-primary text-pretty">
                You&apos;ve made it to your destination. Now it&apos;s time to
                give yourself a little break.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href="/check-in"
                onClick={(e) => handleLink(e, '/check-in')}
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-primary text-on-primary font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>Begin Check-In</span>
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </a>

              <a
                href="/activities"
                onClick={(e) => handleLink(e, '/activities')}
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-surface-card border border-outline text-on-surface font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:bg-sky-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline"
              >
                <span>Take a Breath</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <CommunityImagePinboard />
          </div>
        </div>
      </section>

      {/* Community Corkboard ("Notes Left for the Next Passenger") */}
      <CommunityCorkboard />

      {/* Feature Navigation Cards (4 Main Buttons) */}
      <section className="max-w-6xl w-full mx-auto px-4 md:px-8 py-12 flex flex-col gap-8">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-primary">
            Choose Your Next Stop
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
            Where would you like to pause?
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {NEXT_STOP_CARDS.map((card) => (
            <a
              key={card.path}
              href={card.path}
              onClick={(e) => handleLink(e, card.path)}
              className="group h-full bg-surface-card text-on-surface-card border border-outline-subtle rounded-lg p-6 shadow-sm flex flex-col justify-between gap-6 transition-colors duration-state-change ease-state-change hover:border-secondary hover:bg-sky-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <header className="flex items-start justify-between gap-4">
                <div className="w-12 h-12 rounded-full bg-sky-blue flex items-center justify-center text-primary group-hover:bg-surface-card transition-colors duration-state-change">
                  <span
                    className="material-symbols-outlined text-[24px]"
                    aria-hidden="true"
                  >
                    {card.icon}
                  </span>
                </div>
                <span
                  className="material-symbols-outlined text-primary text-[24px] transition-transform duration-state-change group-hover:translate-x-1"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </header>
              <div className="flex flex-col gap-1">
                <h3 className="font-headline text-headline-md text-on-surface-card">
                  {card.title}
                </h3>
                <p className="font-body text-body-md text-on-surface-card text-pretty">
                  {card.description}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
