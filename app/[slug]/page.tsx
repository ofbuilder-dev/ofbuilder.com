import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AppNav from "@/components/app/AppNav";
import Faq from "@/components/app/Faq";
import Gallery from "@/components/app/Gallery";
import Motif from "@/components/app/Motif";
import PhoneShowcase from "@/components/app/PhoneShowcase";
import AppIcon from "@/components/ui/AppIcon";
import CountUp from "@/components/ui/CountUp";
import Icon from "@/components/ui/Icon";
import PlayBadge from "@/components/ui/PlayBadge";
import Reveal from "@/components/ui/Reveal";
import Tilt from "@/components/ui/Tilt";
import Logo from "@/components/site/Logo";
import Terminal from "@/components/app/Terminal";
import { apps, appsInSuite, contactEmail, getApp, getSuite } from "@/lib/apps";
import JsonLd from "@/components/site/JsonLd";
import { appLd, breadcrumbLd, faqLd, ogImage } from "@/lib/seo";
import { ink } from "@/lib/color";
import { appSeo } from "@/lib/appSeo";
import { hasPractice, loadPractice } from "@/lib/questions";
import DailyQuestion from "@/components/practice/DailyQuestion";
import InstallBar from "@/components/app/InstallBar";
import { guides } from "@/lib/guides";
import { localesFor } from "@/lib/i18n";
import { reviewsFor, screensFor } from "@/lib/media";
import { getAllPosts } from "@/lib/blog";

export const dynamicParams = false;

export function generateStaticParams() {
  return apps.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const app = getApp((await params).slug);
  if (!app) return {};
  const seo = appSeo[app.slug];
  return {
    title: { absolute: seo.title },
    description: seo.description,
    keywords: seo.keywords,
    alternates: {
      canonical: `/${app.slug}/`,
      ...(localesFor(app.slug).length
        ? { languages: { en: `/${app.slug}/`, ...Object.fromEntries(localesFor(app.slug).map((l) => [l, `/${app.slug}/${l}/`])), "x-default": `/${app.slug}/` } }
        : {}),
    },
    openGraph: { title: seo.title, description: seo.description, url: `/${app.slug}/`, type: "website", images: ogImage(app.slug, app.name) },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: [`/og/${app.slug}.png`] },
    icons: { icon: app.icon, apple: app.icon },
  };
}

// Free web extras for non-exam apps.
const EXTRAS: Record<string, { emoji: string; title: string; body: string; href: string; cta: string }> = {
  brightkids: { emoji: "🦁", title: "Free games for little ones", body: "Letter Safari, Counting Garden and Colour Pop: quick learning games right in your browser, with sounds and stars.", href: "/kids/", cta: "Play now" },
  "network-plus": { emoji: "🧮", title: "Free subnet calculator", body: "Work out the network, broadcast, mask and host range for any IPv4 address. Handy for Network+ revision.", href: "/tools/subnet-calculator/", cta: "Open calculator" },
  "security-plus": { emoji: "🔐", title: "Free Security+ tools", body: "A searchable acronyms cheat sheet and a private password strength checker, handy for revision.", href: "/tools/security-plus-acronyms/", cta: "Open cheat sheet" },
  "a-plus-core-1": { emoji: "🔌", title: "Common ports cheat sheet", body: "Every port number the CompTIA exams ask about, searchable by number or protocol.", href: "/tools/common-ports/", cta: "Open cheat sheet" },
  ilmai: { emoji: "🕌", title: "Prayer times & Qibla, free", body: "Today's prayer times and the Qibla direction for your location, plus an Ayah of the day to reflect on.", href: "/tools/prayer-times/", cta: "See prayer times" },
  sleepwise: { emoji: "😴", title: "Free sleep calculator", body: "Find the best time to go to bed or wake up, based on 90-minute sleep cycles.", href: "/tools/sleep-calculator/", cta: "Work out my bedtime" },
  renu: { emoji: "💸", title: "What do your subscriptions really cost?", body: "Add what you pay for and see the total per month, per year and over five years. Private, on your device.", href: "/tools/subscription-calculator/", cta: "Add up my subscriptions" },
  budgetwise: { emoji: "📊", title: "Free 50/30/20 budget calculator", body: "Split your take-home pay into needs, wants and savings, then plan your debt payoff and savings goals with our free money tools.", href: "/tools/budget-calculator/", cta: "Try the budget calculator" },
  "driving-theory": { emoji: "🚗", title: "Stopping distances calculator", body: "Learn the Highway Code stopping distances from 20 to 70 mph, on dry, wet and icy roads.", href: "/tools/stopping-distances/", cta: "Open calculator" },
  "motorcycle-theory": { emoji: "🏍️", title: "Stopping distances calculator", body: "Learn the Highway Code stopping distances from 20 to 70 mph, on dry, wet and icy roads.", href: "/tools/stopping-distances/", cta: "Open calculator" },
};

const LANG_LABEL: Record<string, string> = { de: "🇩🇪 Auf Deutsch", da: "🇩🇰 På dansk", nl: "🇳🇱 In het Nederlands" };

// Eyebrows sit on light backgrounds, so the brand colour is deepened until it's readable; pass onDark to keep it bright.
function Eyebrow({ children, color, onDark = false }: { children: React.ReactNode; color: string; onDark?: boolean }) {
  return (
    <p className="text-sm font-bold uppercase tracking-[0.2em]" style={{ color: onDark ? color : ink(color) }}>
      {children}
    </p>
  );
}

export default async function AppPage({ params }: { params: Promise<{ slug: string }> }) {
  const app = getApp((await params).slug);
  if (!app) notFound();
  const suite = getSuite(app.suiteId)!;
  const seo = appSeo[app.slug];
  // Search-question FAQs come first: they target what people type into Google.
  const faq = [...seo.faq, ...app.faq];
  // Up to three indexable articles about this app, newest first.
  const posts = getAllPosts().filter((p) => p.app === app.slug && !p.noindex).slice(0, 3);
  const practice = hasPractice(app.slug) ? loadPractice(app.slug) : null;
  const screens = screensFor(app);
  const reviews = reviewsFor(app);
  const guide = guides[app.slug];
  const { primary, secondary, soft, dark } = app.theme;
  const siblings = appsInSuite(app.suiteId).filter((a) => a.slug !== app.slug);
  const screenTheme = { primary, secondary, soft, dark };
  const heroText = dark ? "text-white" : "text-[#0f0f1a]";
  const heroSub = dark ? "text-white/75" : "text-[#3d3d52]";

  return (
    <div id="top" className="relative" style={{ ["--app" as string]: primary }}>
      <JsonLd
        data={[
          appLd(app, seo.keywords),
          faqLd(faq),
          ...(app.video
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "VideoObject",
                  name: app.video.caption,
                  description: app.tagline,
                  thumbnailUrl: `https://ofbuilder.com${app.video.poster}`,
                  contentUrl: `https://ofbuilder.com${app.video.src}`,
                  uploadDate: app.video.uploaded,
                  duration: `PT${app.video.seconds}S`,
                },
              ]
            : []),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: suite.name, path: `/suites/${suite.id}/` },
            { name: app.shortName, path: `/${app.slug}/` },
          ]),
        ]}
      />
      <AppNav name={app.shortName} icon={app.icon} color={primary} playUrl={app.playUrl} darkHero={dark} practiceHref={practice ? `/${app.slug}/mock-test/` : undefined} />

      {/* ── Hero ── */}
      <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden px-5 pb-20 pt-32">
        <Motif app={app} />
        <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-14 lg:grid-cols-[1.25fr_1fr]">
          <div>
            {(localesFor(app.slug).length > 0 || app.rating) && (
              <Reveal y={20} className="mb-6 flex flex-wrap items-center gap-3">
                {app.rating && (
                  <span className={`text-sm font-semibold ${heroText}`}>
                    <span className="tracking-widest text-amber-400">★★★★★</span> {app.rating.toFixed(1)} on Google Play
                  </span>
                )}
                {localesFor(app.slug).map((l) => (
                  <Link key={l} href={`/${app.slug}/${l}/`} hrefLang={l} className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold backdrop-blur ${dark ? "bg-white/10 text-white ring-1 ring-white/20" : "bg-white/80 ring-1 ring-black/5"}`}>
                    {LANG_LABEL[l] ?? l}
                  </Link>
                ))}
              </Reveal>
            )}
            <Reveal delay={0.1}>
              <h1 className={`font-display text-[clamp(2.6rem,7vw,5.6rem)] font-extrabold leading-[0.95] ${heroText}`}>{app.shortName}</h1>
            </Reveal>
            <Reveal delay={0.18}>
              <p className="font-display mt-4 text-2xl font-bold sm:text-3xl" style={{ color: dark ? secondary : primary }}>
                {app.tagline}
              </p>
            </Reveal>
            <Reveal delay={0.26}>
              <p className={`mt-5 max-w-xl text-lg leading-relaxed ${heroSub}`}>{app.description[0]}</p>
            </Reveal>
            <Reveal delay={0.34} className="mt-9 flex flex-wrap items-center gap-3">
              <PlayBadge href={app.playUrl} dark={!dark} />
              <a href="#features" className={`inline-flex h-16 items-center rounded-2xl px-6 text-base font-semibold transition-transform hover:-translate-y-1 ${dark ? "bg-white/10 text-white ring-1 ring-white/20" : "bg-white ring-1 ring-black/10"}`}>
                Explore features ↓
              </a>
            </Reveal>
            {app.motif === "circuit" && (
              <Reveal delay={0.45} className="mt-8 hidden max-w-sm sm:block">
                <Terminal color={secondary} lines={[`$ ofb study --cert "${app.shortName}"`, "› loading objectives…  done", "› weak domain found → drilling", "› readiness: 87% ✓"]} />
              </Reveal>
            )}
          </div>
          <PhoneShowcase screens={screens} theme={screenTheme} name={app.shortName} icon={app.icon} />
        </div>
      </section>

      {/* ── Free web practice (exam apps with a question bank) ── */}
      {practice && (
        <section className="px-5 pt-16">
          <Reveal>
            <div className="mx-auto max-w-6xl rounded-[2.5rem] bg-white p-8 ring-1 ring-black/5 sm:p-10">
              <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-xl">
                  <Eyebrow color={primary}>Try it free, no download</Eyebrow>
                  <h2 className="font-display mt-3 text-3xl font-extrabold sm:text-4xl">Test yourself right now</h2>
                  <p className="mt-3 text-[#3d3d52]">
                    Practise {practice.examName} questions by topic, or take a free{" "}
                    {Math.min(practice.exam.questions, practice.mockPool.length)}-question mock test in your browser.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 lg:w-[34rem]">
                  {[
                    ["⏱️", "Free mock test", `/${app.slug}/mock-test/`],
                    ["📊", "Am I ready?", `/${app.slug}/readiness/`],
                    ["🎯", "Practice by topic", `/${app.slug}/practice/`],
                    ["📖", "Sample questions", `/${app.slug}/questions/`],
                  ].map(([e, l, h]) => (
                    <Link key={h} href={h} className="group flex flex-col gap-2 rounded-2xl p-5 font-bold transition-all hover:-translate-y-1 hover:shadow-lg" style={{ background: soft }}>
                      <span className="text-2xl">{e}</span>
                      {l}
                      <span className="text-sm font-semibold transition-transform group-hover:translate-x-1" style={{ color: primary }}>
                        Start →
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
              <div className="mt-8">
                <DailyQuestion sources={[{ slug: app.slug, label: app.shortName, color: primary, }]} compact />
              </div>
              {guide && (
                <Link href={`/${app.slug}/guide/`} className="mt-4 flex items-center justify-between gap-4 rounded-2xl p-5 font-bold transition-colors hover:bg-black/[0.03]" style={{ background: soft }}>
                  <span>
                    📘 The complete {guide.examName} guide
                    <span className="block text-sm font-medium text-[#6b6b80]">Format, booking, what to bring and a free 7, 14 or 30-day study plan</span>
                  </span>
                  <span style={{ color: primary }}>→</span>
                </Link>
              )}
              {practice.isSample && <p className="mt-3 text-center text-xs font-semibold text-amber-700">Preview: sample questions. Real questions are coming soon.</p>}
            </div>
          </Reveal>
        </section>
      )}

      {EXTRAS[app.slug] && (
        <section className="px-5 pt-16">
          <Reveal>
            <Link href={EXTRAS[app.slug].href} className="group mx-auto flex max-w-6xl flex-col items-start gap-6 rounded-[2.5rem] bg-white p-8 ring-1 ring-black/5 transition-shadow hover:shadow-xl sm:flex-row sm:items-center sm:p-10">
              <span className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl text-5xl transition-transform group-hover:rotate-6 group-hover:scale-110" style={{ background: soft }}>
                {EXTRAS[app.slug].emoji}
              </span>
              <div className="flex-1">
                <Eyebrow color={primary}>Try it free, no download</Eyebrow>
                <h2 className="font-display mt-2 text-3xl font-extrabold">{EXTRAS[app.slug].title}</h2>
                <p className="mt-2 text-[#3d3d52]">{EXTRAS[app.slug].body}</p>
              </div>
              <span className="rounded-full px-6 py-3.5 font-bold text-white shadow-lg" style={{ background: primary }}>
                {EXTRAS[app.slug].cta} →
              </span>
            </Link>
          </Reveal>
        </section>
      )}

      {/* ── Stats / overview ── */}
      <section className="relative px-5 py-24" style={{ background: soft }}>
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <Reveal>
            <Eyebrow color={primary}>Overview</Eyebrow>
            <h2 className="font-display mt-3 text-4xl font-extrabold sm:text-5xl">{seo.heading}</h2>
            <p className="mt-4 text-lg leading-relaxed text-[#3d3d52]">{seo.intro}</p>
            {app.description.slice(1).map((p, i) => (
              <p key={i} className="mt-4 text-lg leading-relaxed text-[#3d3d52]">
                {p}
              </p>
            ))}
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-3">
            {app.stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.1}>
                <div className="flex h-full flex-col justify-between rounded-[2rem] bg-white p-6 shadow-[0_20px_50px_-25px_rgba(15,15,26,0.3)] ring-1 ring-black/5 transition-transform hover:-translate-y-2">
                  <div className="font-display text-4xl font-extrabold" style={{ color: i === 1 ? secondary : primary }}>
                    <CountUp value={s.value} />
                  </div>
                  <p className="mt-3 text-sm font-medium text-[#3d3d52]">{s.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-28">
        <Reveal className="max-w-2xl">
          <Eyebrow color={primary}>Features</Eyebrow>
          <h2 className="font-display mt-3 text-4xl font-extrabold sm:text-6xl">Everything you need, nothing you don&apos;t.</h2>
        </Reveal>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {app.features.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 0.08}>
              <Tilt className="h-full" max={7}>
                <div className="group relative h-full overflow-hidden rounded-[2rem] bg-white p-7 ring-1 ring-black/5 transition-shadow hover:shadow-2xl">
                  <div aria-hidden className="absolute -right-10 -top-10 h-36 w-36 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-60" style={{ background: i % 2 ? secondary : primary }} />
                  <span className="relative grid h-14 w-14 place-items-center rounded-2xl text-white shadow-lg transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110" style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}>
                    <Icon name={f.icon} size={26} />
                  </span>
                  <h3 className="relative mt-6 text-xl font-bold">{f.title}</h3>
                  <p className="relative mt-2 leading-relaxed text-[#3d3d52]">{f.body}</p>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Screens ── */}
      <section id="screens" className="relative scroll-mt-24 overflow-hidden py-24" style={{ background: dark ? "#0b0b1a" : soft, color: dark ? "#fff" : undefined }}>
        <div className="mx-auto max-w-6xl px-5">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow color={dark ? secondary : primary} onDark={dark}>Inside the app</Eyebrow>
              <h2 className="font-display mt-3 text-4xl font-extrabold sm:text-5xl">Take a look around.</h2>
            </div>
            <p className={`text-sm ${dark ? "text-white/60" : "text-[#6b6b80]"}`}>← Drag to explore →</p>
          </Reveal>
        </div>
        <Gallery screens={screens} theme={screenTheme} name={app.shortName} icon={app.icon} />
        {app.video && (
          <div className="mx-auto mt-16 max-w-4xl px-5">
            <h3 className="font-display text-2xl font-extrabold sm:text-3xl">{app.video.caption}</h3>
            {/* preload="none": the trailer downloads only when someone presses play. */}
            <video
              controls
              playsInline
              preload="none"
              poster={app.video.poster}
              width={1280}
              height={720}
              className="mt-5 aspect-video w-full rounded-[1.75rem] bg-black shadow-2xl ring-1 ring-black/10"
            >
              <source src={app.video.src} type="video/mp4" />
              <a href={app.video.src}>Download the {app.shortName} trailer</a>
            </video>
          </div>
        )}
      </section>

      {/* ── How it works ── */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-28">
        <Reveal className="text-center">
          <Eyebrow color={primary}>How it works</Eyebrow>
          <h2 className="font-display mx-auto mt-3 max-w-2xl text-4xl font-extrabold sm:text-5xl">Three steps. That&apos;s it.</h2>
        </Reveal>
        <div className="relative mt-16 grid gap-6 md:grid-cols-3">
          <div aria-hidden className="absolute left-[16%] right-[16%] top-10 hidden h-1 rounded-full md:block" style={{ background: `linear-gradient(90deg, ${primary}, ${secondary})`, opacity: 0.3 }} />
          {app.howItWorks.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.15} className="relative text-center">
              <div className="font-display relative mx-auto grid h-20 w-20 place-items-center rounded-full bg-white text-3xl font-extrabold shadow-xl ring-4 transition-transform hover:scale-110" style={{ color: primary, ["--tw-ring-color" as string]: soft }}>
                {i + 1}
              </div>
              <h3 className="mt-6 text-xl font-bold">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-xs leading-relaxed text-[#3d3d52]">{s.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="scroll-mt-24 px-5 py-24" style={{ background: soft }}>
        <div className="mx-auto max-w-4xl">
          <Reveal className="text-center">
            <Eyebrow color={primary}>Pricing</Eyebrow>
            <h2 className="font-display mt-3 text-4xl font-extrabold sm:text-5xl">
              {app.pricing.allFree ? "Free. Everything unlocked." : "Start free. Upgrade if you love it."}
            </h2>
          </Reveal>
          <div className={`mt-14 grid gap-5 ${app.pricing.allFree ? "mx-auto max-w-md" : "md:grid-cols-2"}`}>
            <Reveal>
              <div className="h-full rounded-[2rem] bg-white p-8 ring-1 ring-black/5">
                <h3 className="text-lg font-bold">{app.pricing.allFree ? "Everything" : "Free"}</h3>
                <p className="font-display mt-2 text-5xl font-extrabold">$0</p>
                <ul className="mt-6 space-y-3">
                  {app.pricing.free.map((f) => (
                    <li key={f} className="flex gap-3 text-[#3d3d52]">
                      <span style={{ color: primary }}>✓</span> {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-8">
                  <PlayBadge href={app.playUrl} label="Download free on" />
                </div>
              </div>
            </Reveal>
            {!app.pricing.allFree && (
            <Reveal delay={0.1}>
              <div className="relative h-full overflow-hidden rounded-[2rem] p-8 text-white shadow-2xl" style={{ background: `linear-gradient(140deg, ${primary}, ${secondary})` }}>
                <div aria-hidden className="dot-grid absolute inset-0 opacity-20" />
                <span className="relative rounded-full bg-white/20 px-3 py-1 text-xs font-bold">Most popular</span>
                <h3 className="relative mt-4 text-lg font-bold">Pro</h3>
                <p className="font-display relative mt-2 text-4xl font-extrabold">{app.pricing.proPrice ?? "In-app upgrade"}</p>
                <ul className="relative mt-6 space-y-3">
                  {app.pricing.pro.map((f) => (
                    <li key={f} className="flex gap-3">
                      <span>★</span> {f}
                    </li>
                  ))}
                </ul>
                <p className="relative mt-8 text-sm text-white/80">Upgrade any time from inside the app. Current prices are shown on Google Play.</p>
              </div>
            </Reveal>
            )}
          </div>
        </div>
      </section>

      {/* ── Reviews / rating ── */}
      {(reviews.length > 0 || app.rating) && (
        <section className="mx-auto max-w-6xl px-5 py-24">
          {reviews.length > 0 ? (
            <>
              <Reveal className="text-center">
                <Eyebrow color={primary}>Reviews</Eyebrow>
                <h2 className="font-display mt-3 text-4xl font-extrabold">Loved by our users</h2>
              </Reveal>
              <div className="mt-12 grid gap-5 md:grid-cols-3">
                {reviews.map((r, i) => (
                  <Reveal key={i} delay={i * 0.1}>
                    <blockquote className="h-full rounded-[2rem] bg-white p-7 ring-1 ring-black/5">
                      <div className="text-amber-400">{"★".repeat(r.rating)}</div>
                      <p className="mt-3 leading-relaxed">“{r.text}”</p>
                      <footer className="mt-4 text-sm font-semibold text-[#6b6b80]">{r.name}</footer>
                    </blockquote>
                  </Reveal>
                ))}
              </div>
            </>
          ) : (
            <Reveal>
              <div className="relative overflow-hidden rounded-[2.5rem] p-10 text-center text-white sm:p-16" style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}>
                <div className="font-display text-7xl font-extrabold sm:text-8xl">
                  <CountUp value={app.rating!.toFixed(1)} />
                </div>
                <div className="mt-2 text-3xl tracking-[0.3em] text-amber-300">★★★★★</div>
                <p className="mt-4 text-lg font-semibold">Average rating on Google Play</p>
                <a href={app.playUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block rounded-full bg-white px-6 py-3 font-bold text-[#0f0f1a] transition-transform hover:-translate-y-1">
                  Read reviews on Google Play ↗
                </a>
              </div>
            </Reveal>
          )}
        </section>
      )}

      {/* ── FAQ ── */}
      <section id="faq" className="mx-auto grid max-w-6xl scroll-mt-24 gap-12 px-5 py-24 lg:grid-cols-[1fr_1.6fr]">
        <Reveal>
          <Eyebrow color={primary}>FAQ</Eyebrow>
          <h2 className="font-display mt-3 text-4xl font-extrabold sm:text-5xl">Questions, answered.</h2>
          <p className="mt-4 text-[#3d3d52]">
            Still curious? Email{" "}
            <a href={`mailto:${contactEmail}?subject=${encodeURIComponent(app.shortName)}`} className="font-semibold underline" style={{ color: primary }}>
              {contactEmail}
            </a>
          </p>
        </Reveal>
        <Faq items={faq} color={primary} />
      </section>

      {/* ── Support & legal ── */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <Reveal>
          <div className="rounded-[2.5rem] bg-white p-8 ring-1 ring-black/5 sm:p-10">
            <h2 className="font-display text-3xl font-extrabold">Support & legal</h2>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: "ShieldCheck", label: "Privacy policy", href: app.privacyUrl },
                app.termsUrl && { icon: "FileText", label: "Terms of use", href: app.termsUrl },
                app.deleteAccountUrl && { icon: "UserX", label: "Delete account & data", href: app.deleteAccountUrl },
                { icon: "Mail", label: "Email support", href: `mailto:${contactEmail}?subject=${encodeURIComponent(app.shortName + " support")}` },
                { icon: "Store", label: "Google Play listing", href: app.playUrl },
              ]
                .filter((x): x is { icon: string; label: string; href: string } => Boolean(x))
                .map((l) => (
                  <a key={l.label} href={l.href} className="group flex items-center gap-3 rounded-2xl p-4 transition-colors hover:bg-black/[0.03]" style={{ background: soft }}>
                    <span className="grid h-10 w-10 place-items-center rounded-xl text-white transition-transform group-hover:scale-110" style={{ background: primary }}>
                      <Icon name={l.icon} size={18} />
                    </span>
                    <span className="font-semibold">{l.label}</span>
                    <span className="ml-auto transition-transform group-hover:translate-x-1">→</span>
                  </a>
                ))}
            </div>
            {app.disclaimer && <p className="mt-6 text-xs text-[#6b6b80]">{app.disclaimer}</p>}
          </div>
        </Reveal>
      </section>

      {/* ── From the blog ── */}
      {posts.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pb-24">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-extrabold">Read more about {app.shortName}</h2>
            <Link href="/blog/" className="font-semibold" style={{ color: ink(primary) }}>
              All articles →
            </Link>
          </Reveal>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {posts.map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}/`} className="group flex flex-col rounded-3xl bg-white p-6 ring-1 ring-black/5 transition-all hover:-translate-y-1 hover:shadow-xl">
                <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#6b6b80]">{p.category}</span>
                <h3 className="mt-2 text-lg font-bold leading-snug">{p.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-[#3d3d52]">{p.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── More from suite ── */}
      {siblings.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pb-24">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-extrabold">More from the {suite.short} suite</h2>
            <Link href={`/suites/${suite.id}/`} className="font-semibold" style={{ color: suite.color }}>
              View suite →
            </Link>
          </Reveal>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {siblings.map((s, i) => (
              <Reveal key={s.slug} delay={i * 0.05}>
                <Link href={`/${s.slug}/`} className="group flex flex-col items-center gap-3 rounded-3xl bg-white p-5 text-center ring-1 ring-black/5 transition-all hover:-translate-y-2 hover:shadow-xl">
                  <AppIcon src={s.icon} name={s.shortName} size={64} className="transition-transform group-hover:rotate-6" />
                  <span className="text-sm font-semibold">{s.shortName}</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ── CTA ── */}
      <section className="px-5 pb-16">
        <Reveal>
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[3rem] px-8 py-20 text-center text-white" style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}>
            <div aria-hidden className="blob -left-20 -top-20 h-72 w-72 bg-white" style={{ opacity: 0.25 }} />
            <div className="relative mx-auto w-fit animate-bob">
              <AppIcon src={app.icon} name={app.shortName} size={88} />
            </div>
            <h2 className="font-display relative mt-6 text-4xl font-extrabold sm:text-6xl">Get {app.shortName} today.</h2>
            <p className="relative mx-auto mt-4 max-w-md text-lg text-white/85">{app.tagline}</p>
            <div className="relative mt-8 flex justify-center">
              <PlayBadge href={app.playUrl} dark={false} />
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="border-t px-5 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-[#6b6b80] sm:flex-row">
          <Link href="/" className="flex items-center gap-2">
            <span>Made with ♥ by</span> <Logo size={24} />
          </Link>
          <div className="flex flex-wrap gap-5">
            <Link href="/apps/" className="hover:text-[#0f0f1a]">All apps</Link>
            <a href={app.privacyUrl} className="hover:text-[#0f0f1a]">Privacy</a>
            <a href={`mailto:${contactEmail}`} className="hover:text-[#0f0f1a]">Support</a>
          </div>
        </div>
      </footer>
      <InstallBar name={app.shortName} icon={app.icon} color={primary} playUrl={app.playUrl} />
    </div>
  );
}
