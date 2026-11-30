import React, { useState } from 'react';

const GROUP_SEVEN_MEMBERS = [
  'Aldover, Olivia Jean S.',
  'Mallanao, Frank Jacob P.',
  'Ongchangco, Anthony N.',
  'Puti-an, Zachary Joshua C.',
  'Sangil, Jashley Megayle D.',
];

export function AboutPage() {
  const [purposeBgError, setPurposeBgError] = useState(false);
  const [recoveryBgError, setRecoveryBgError] = useState(false);

  return (
    <>
      {/* Section 1: Purpose of the Website & Background of the Crisis */}
      <section className="relative overflow-hidden border-b border-outline-subtle bg-surface py-12">
        {!purposeBgError && (
          <img
            src="/assets/aistudio/f1a72496-e4ce-456a-8168-8c1b82ccf1f0_cbf9e83f.jfif"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setPurposeBgError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-80 pointer-events-none select-none"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#F5EFEB]/20 pointer-events-none"
        />

        <div className="relative z-10 max-w-5xl w-full mx-auto px-4 md:px-8 flex flex-col gap-6">
          <div className="bg-[#F5EFEB]/85 backdrop-blur-[2px] border border-outline-subtle/80 rounded-lg px-6 py-4 self-start shadow-xs flex flex-col gap-1.5">
            <span className="font-mono text-mono-sm text-primary">
              OUR STORY / ABOUT US
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              Purpose of the Website
            </h1>
            <span className="font-label text-label-sm text-primary">
              Background of the Philippine Public Transportation Crisis
            </span>
          </div>

          <div className="bg-surface-card/92 backdrop-blur-[2px] border border-outline-subtle rounded-lg p-6 md:p-8 shadow-sm flex flex-col gap-4">
            <p className="font-body text-body-lg text-on-surface-card text-pretty">
              Public transportation has been a problem in the Philippines for
              many years. A lot of students rely on public transportation to get
              to school. This can be difficult because of heavy traffic and long
              waiting times. Sometimes students are already tired before they
              even get to school.
            </p>
            <p className="font-body text-body-lg text-on-surface-card text-pretty">
              Our previous project,{' '}
              <strong className="font-semibold text-primary">
                Biyahero: Commute Smart, Arrive Safe
              </strong>
              , focused on helping students prepare for the problems they might
              face while commuting. This time we wanted to focus on how students
              feel after their commute.
            </p>
            <p className="font-body text-body-lg text-on-surface-card text-pretty">
              <strong className="font-semibold text-primary">
                Biyahero: Rest Stop
              </strong>{' '}
              was created to help commuters take care of their mental health.
              The website gives them a space to reflect on their experiences and
              express how they feel. There are also simple activities that they
              can try to relieve stress after a tiring commute.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Understanding the Commuting Experience Effect on People */}
      <section className="max-w-5xl w-full mx-auto px-4 md:px-8 py-6">
        <article className="bg-sky-blue border border-outline-subtle rounded-lg p-6 md:p-8 shadow-sm flex flex-col gap-5">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-full bg-surface-card flex items-center justify-center text-primary shrink-0">
              <span
                className="material-symbols-outlined text-[22px]"
                aria-hidden="true"
              >
                commute
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-mono text-mono-sm text-primary">
                THE DAILY TOLL
              </span>
              <h2 className="font-headline text-headline-md md:text-headline-lg text-on-sky-blue text-balance">
                Understanding the commuting experience effect on people
              </h2>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <p className="font-body text-body-lg text-on-sky-blue text-pretty">
              Commuting is a normal part of everyday life for many Filipinos.
              However, it can be more tiring than people realize. A difficult
              commute can affect someone&apos;s mood for the rest of the day.
            </p>
            <p className="font-body text-body-lg text-on-sky-blue text-pretty">
              For example, a UST student might have to wake up at five in the
              morning just to attend a seven o&apos;clock class. By the time
              they arrive at school, they might already be too tired to focus.
              They also have to go through another tiring commute on the way home
              even though they still have schoolwork to finish.
            </p>
            <p className="font-body text-body-lg text-on-sky-blue text-pretty">
              Having to experience this almost every day can affect a
              student&apos;s mental health and productivity. It also leaves them
              with less time to rest or do things they enjoy. These are problems
              that many commuters face but don&apos;t always get to talk about.
            </p>
          </div>
        </article>
      </section>

      {/* Section 3: Importance of a Post-Disaster Response */}
      <section className="relative overflow-hidden bg-primary text-on-primary py-14 my-6">
        {!recoveryBgError && (
          <img
            src="/assets/aistudio/135582ea-5f8a-4868-ae53-41311f7bddfb_331538b7.jfif"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setRecoveryBgError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-80 pointer-events-none select-none"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#2F4156]/20 pointer-events-none"
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 md:px-8">
          <div className="bg-[#2F4156]/75 backdrop-blur-[2px] border border-sky-blue/25 rounded-lg p-6 md:p-8 max-w-2xl flex flex-col gap-5 shadow-sm">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-mono-sm text-sky-blue">
                WHY RECOVERY MATTERS
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-primary text-balance">
                Importance of a post-disaster response
              </h2>
            </div>

            <div className="flex flex-col gap-4 max-w-prose">
              <p className="font-body text-body-lg text-sky-blue text-pretty">
                When dealing with a crisis, it is important to consider how
                people recover from it. Getting through a difficult situation
                does not always mean that the stress from it is gone.
              </p>
              <p className="font-body text-body-lg text-sky-blue text-pretty">
                The public transportation crisis is different from a typical
                disaster since it is an ongoing problem. Commuters may still
                feel tired or frustrated even after getting home. Some might not
                even have enough time to rest before going through the same
                experience the next day.
              </p>
              <p className="font-body text-body-lg text-sky-blue text-pretty">
                This is why mental health and psychosocial support are
                important. Simple things like writing about your day or taking
                some time to relax may help you deal with stress.
              </p>
              <p className="font-body text-body-lg text-on-primary text-pretty">
                Although our website cannot solve the transportation crisis in
                the Philippines, we hope that it can help commuters cope with
                some of its effects on their mental health.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Acknowledgments */}
      <section className="max-w-5xl w-full mx-auto px-4 md:px-8 py-12 flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-primary">
            Community &amp; Credits
          </span>
          <h2 className="font-headline text-headline-md text-on-surface">
            Acknowledgments
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          <article className="md:col-span-2 bg-surface-card border border-outline-subtle rounded-lg p-6 md:p-8 shadow-sm flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-4">
              <p className="font-body text-body-lg text-on-surface-card text-pretty">
                We dedicate this website to Filipino commuters who experience the
                difficulties of public transportation every day. We especially
                want to recognize students who have to deal with tiring commutes
                on top of their school responsibilities.
              </p>
              <p className="font-body text-body-lg text-on-surface-card text-pretty">
                Their experiences inspired us to create our previous SOUP
                project and this website. We would also like to thank everyone
                who shared their ideas and helped make this project possible.
              </p>
              <p className="font-body text-body-lg text-on-surface-card text-pretty">
                This website was developed by{' '}
                <strong className="font-semibold text-primary">Group 7</strong>{' '}
                as part of our Science Outcomes-Based Unified Project (SOUP).
              </p>
            </div>

            <p className="font-body text-body-md text-secondary border-t border-outline-subtle pt-4 text-pretty">
              We hope that this website can give commuters some comfort after a
              tiring day and remind them that it is okay to take some time to
              rest.
            </p>
          </article>

          <aside className="bg-sky-blue border border-outline-subtle rounded-lg p-6 shadow-sm flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-mono-sm text-primary">
                SOUP • GROUP 7
              </span>
              <h3 className="font-title text-title-lg text-on-sky-blue">
                Project Team
              </h3>
            </div>
            <ul className="flex flex-col gap-2 font-body text-body-md text-on-sky-blue">
              {GROUP_SEVEN_MEMBERS.map((member) => (
                <li
                  key={member}
                  className="bg-surface-card/85 border border-outline-subtle rounded-md px-4 py-2 font-medium text-on-surface-card"
                >
                  {member}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>
    </>
  );
}
