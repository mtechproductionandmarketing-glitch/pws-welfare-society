import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, HeartHandshake, Users, Calendar, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SectionHeading } from '@/components/public/section-heading';
import { EmptyState } from '@/components/ui/empty-state';
import {
  getPublishedPrograms,
  getPublishedNews,
  getUpcomingEvents,
  getGalleryPreview,
} from '@/lib/data/public';
import { getPublicMediaUrl } from '@/lib/utils/media';
import { stripHtml } from '@/lib/utils/sanitize';
import { format } from 'date-fns';

export default async function HomePage() {
  const [programs, news, upcomingEvents, galleryPreview] = await Promise.all([
    getPublishedPrograms(),
    getPublishedNews(3),
    getUpcomingEvents(3),
    getGalleryPreview(8),
  ]);

  return (
    <>
      {/* ---------------------------------------------------------- */}
      {/* Hero                                                      */}
      {/* ---------------------------------------------------------- */}
      <section className="relative overflow-hidden bg-pws-offwhite">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:items-center lg:py-28">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-pws-tertiary">
              PAF-IAST Welfare Society
            </p>
            <h1 className="font-display mt-3 text-4xl font-semibold leading-tight text-pws-primary sm:text-5xl">
              Students supporting students, one act of welfare at a time.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-pws-charcoal/75">
              PWS runs student welfare programs, mentorship, and community outreach across
              PAF-IAST — funded, organized, and led entirely by the student body.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/get-involved" size="lg">
                Get Involved <ArrowRight size={18} />
              </Button>
              <Button href="/about" variant="outline" size="lg">
                Who We Are
              </Button>
            </div>
          </div>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-pws-secondary/20">
            <div className="flex h-full w-full items-center justify-center">
              <HeartHandshake className="h-20 w-20 text-pws-secondary" strokeWidth={1.25} />
            </div>
          </div>
        </div>
        <span className="pws-divider absolute bottom-0 left-0" />
      </section>

      {/* ---------------------------------------------------------- */}
      {/* Who We Are                                                */}
      {/* ---------------------------------------------------------- */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-3 lg:items-start">
          <SectionHeading
            eyebrow="Who We Are"
            title="A student-led society since day one"
            description="Founded and run by PAF-IAST students, PWS exists to make sure no member of our community faces hardship alone — through direct financial support, mentorship, and a strong campus network."
          />
          <div className="lg:col-span-2">
            <Link
              href="/about"
              className="inline-flex items-center gap-1 text-sm font-medium text-pws-tertiary hover:underline"
            >
              Read our full story <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* What We Do                                                */}
      {/* ---------------------------------------------------------- */}
      <section className="bg-pws-offwhite py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading eyebrow="What We Do" title="Programs built by students, for students" />
          {programs.length === 0 ? (
            <div className="mt-8">
              <EmptyState icon={Sparkles} title="Programs coming soon" />
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {programs.map((program) => (
                <Link
                  key={program.id}
                  href={`/programs/${program.slug}`}
                  className="group block rounded-sm border border-pws-charcoal/10 bg-white p-6 transition-shadow hover:shadow-md"
                >
                  <Sparkles className="h-6 w-6 text-pws-secondary" strokeWidth={1.5} />
                  <h3 className="font-display mt-4 text-lg font-semibold text-pws-primary">
                    {program.title}
                  </h3>
                  {program.summary && (
                    <p className="mt-2 text-sm text-pws-charcoal/70">{program.summary}</p>
                  )}
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-pws-tertiary opacity-0 transition-opacity group-hover:opacity-100">
                    Learn more <ArrowRight size={14} />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* Impact stats                                              */}
      {/* ---------------------------------------------------------- */}
      <section className="bg-pws-primary py-14 text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 sm:px-6 md:grid-cols-4">
          {[
            { label: 'Students Supported', value: '450+' },
            { label: 'Events Held', value: '30+' },
            { label: 'Active Volunteers', value: '120+' },
            { label: 'Years Running', value: '6' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-display text-3xl font-semibold sm:text-4xl">{stat.value}</p>
              <p className="mt-1 text-sm text-white/75">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* Latest News & Upcoming Events                             */}
      {/* ---------------------------------------------------------- */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Latest News" title="From the Society" />
            <div className="mt-8 space-y-6">
              {news.length === 0 ? (
                <EmptyState title="No news published yet" />
              ) : (
                news.map((item) => (
                  <Link key={item.id} href={`/news/${item.slug}`} className="group block">
                    <p className="text-xs font-medium uppercase tracking-wide text-pws-tertiary">
                      {item.published_at && format(new Date(item.published_at), 'MMMM d, yyyy')}
                    </p>
                    <h3 className="font-display mt-1 text-lg font-semibold text-pws-charcoal group-hover:text-pws-primary">
                      {item.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm text-pws-charcoal/70">
                      {item.excerpt || stripHtml(item.content).slice(0, 140)}
                    </p>
                  </Link>
                ))
              )}
            </div>
            <Link
              href="/news"
              className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-pws-tertiary hover:underline"
            >
              All news <ArrowRight size={16} />
            </Link>
          </div>

          <div>
            <SectionHeading eyebrow="Upcoming Events" title="Save the date" />
            <div className="mt-8 space-y-6">
              {upcomingEvents.length === 0 ? (
                <EmptyState icon={Calendar} title="No upcoming events right now" />
              ) : (
                upcomingEvents.map((event) => (
                  <Link key={event.id} href={`/events/${event.slug}`} className="group block">
                    <p className="text-xs font-medium uppercase tracking-wide text-pws-tertiary">
                      {format(new Date(event.start_at), 'MMMM d, yyyy · h:mm a')}
                    </p>
                    <h3 className="font-display mt-1 text-lg font-semibold text-pws-charcoal group-hover:text-pws-primary">
                      {event.title}
                    </h3>
                    {event.location && (
                      <p className="mt-1 text-sm text-pws-charcoal/70">{event.location}</p>
                    )}
                  </Link>
                ))
              )}
            </div>
            <Link
              href="/events"
              className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-pws-tertiary hover:underline"
            >
              All events <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* Gallery preview                                           */}
      {/* ---------------------------------------------------------- */}
      {galleryPreview.length > 0 && (
        <section className="bg-pws-offwhite py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading eyebrow="Gallery" title="Moments from around campus" />
            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {galleryPreview.slice(0, 8).map((image) => {
                const url = getPublicMediaUrl(image.storage_path);
                return (
                  <div
                    key={image.id}
                    className="relative aspect-square overflow-hidden rounded-sm bg-pws-secondary/10"
                  >
                    {url && (
                      <Image
                        src={url}
                        alt={image.alt_text}
                        fill
                        sizes="(max-width: 640px) 50vw, 25vw"
                        className="object-cover"
                      />
                    )}
                  </div>
                );
              })}
            </div>
            <Link
              href="/gallery"
              className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-pws-tertiary hover:underline"
            >
              View full gallery <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------- */}
      {/* Get Involved CTA                                          */}
      {/* ---------------------------------------------------------- */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col items-center gap-6 rounded-sm bg-pws-primary px-6 py-14 text-center text-white sm:px-14">
          <Users className="h-10 w-10" strokeWidth={1.25} />
          <h2 className="font-display max-w-xl text-2xl font-semibold sm:text-3xl">
            Join, volunteer, or partner with the Society
          </h2>
          <p className="max-w-lg text-white/80">
            Whether you want to become a member, volunteer your time, or explore a partnership,
            we&apos;d love to hear from you.
          </p>
          <Button href="/get-involved" variant="secondary" size="lg">
            Get Involved <ArrowRight size={18} />
          </Button>
        </div>
      </section>
    </>
  );
}
