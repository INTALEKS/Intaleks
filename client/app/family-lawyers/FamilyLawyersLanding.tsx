"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowRight,
  Check,
  CircleHelp,
  Clock3,
  FileCheck2,
  FileText,
  Play,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";

const guidePath = "/family-lawyers/family-lawyers-guide.pdf";

const guidePoints = [
  "A checklist for ownership, financials, risks and mediation",
  "Finding the key numbers in a profit and loss statement",
  "Adjusting owner pay and checking the balance sheet",
  "When an online or formal valuation may suit",
];

const reasons = [
  {
    icon: Clock3,
    title: "A practical first step",
    text: "An initial indication of business value for suitable matters, before further valuation work is considered.",
  },
  {
    icon: FileText,
    title: "Clear, structured inputs",
    text: "A handful of financial figures and 10 business questions, with video guidance throughout.",
  },
  {
    icon: FileCheck2,
    title: "A report straight away",
    text: "The preliminary report is available to download when the assessment is complete.",
  },
  {
    icon: ShieldCheck,
    title: "Know when to go further",
    text: "The report is guidance only and does not replace an independent expert valuation where one is required.",
  },
];

const steps = [
  {
    number: "01",
    title: "Check the information",
    text: "Use the guide to review ownership, financial records and the factors that may affect value.",
  },
  {
    number: "02",
    title: "Discover the business value",
    text: "For a suitable matter, use Intaleks to get an initial indication before settlement discussions.",
  },
  {
    number: "03",
    title: "Get expert advice when needed",
    text: "If the matter is complex or requires independent expert evidence, consider a formal valuation.",
  },
];

function GuideFormDemo() {
  const [submitted, setSubmitted] = useState(false);
  const [wantsUpdates, setWantsUpdates] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="relative z-10 rounded-[24px] border border-[#dce6f4] bg-white p-5 shadow-[0_28px_80px_rgba(16,41,71,0.16)] sm:p-7 lg:p-8">
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#dbe8ff] bg-[#f4f8ff] p-4">
        <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e2edff] text-[#2f78e6]">
          <Sparkles aria-hidden="true" className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-bold text-[#13294b]">MailerLite demo form</p>
          <p className="mt-1 text-xs leading-relaxed text-[#52647e]">
            Preview only. This form does not store or send your details.
          </p>
        </div>
      </div>

      {submitted ? (
        <div className="py-3 text-center" aria-live="polite">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f1ff] text-[#2f78e6]">
            <Check aria-hidden="true" className="h-7 w-7" strokeWidth={2.5} />
          </span>
          <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-[#13294b]">Your guide is ready</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#596b83]">
            This is a local preview of the sign-up confirmation. No email was sent and no subscriber was added.
          </p>
          <a
            href={guidePath}
            download
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2f78e6] px-5 py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(47,120,230,0.24)] transition hover:bg-[#1f63cb] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#13294b] sm:w-auto"
          >
            <FileText aria-hidden="true" className="h-4 w-4" />
            Download the guide
          </a>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="mx-auto mt-4 block min-h-11 rounded-lg px-3 text-sm font-semibold text-[#3567ae] underline decoration-[#9bb9e8] underline-offset-4 hover:text-[#13294b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f78e6]"
          >
            Preview the form again
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <h2 className="text-[clamp(23px,3vw,29px)] font-extrabold leading-tight tracking-[-0.025em] text-[#13294b]">
            Get the free guide
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#596b83]">
            The Family Lawyer’s Guide to Business Valuations. A practical five-page PDF for checking business information before mediation and property settlement.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-[#203653]">
              First name
              <input
                name="fields[name]"
                autoComplete="given-name"
                required
                placeholder="Jane"
                className="mt-1.5 min-h-12 w-full rounded-xl border border-[#ccd9eb] bg-white px-3.5 text-base font-normal text-[#13294b] outline-none transition placeholder:text-[#8b98a9] focus:border-[#2f78e6] focus:ring-4 focus:ring-[#2f78e6]/10"
              />
            </label>
            <label className="block text-sm font-semibold text-[#203653]">
              Last name
              <input
                name="fields[last_name]"
                autoComplete="family-name"
                placeholder="Smith"
                className="mt-1.5 min-h-12 w-full rounded-xl border border-[#ccd9eb] bg-white px-3.5 text-base font-normal text-[#13294b] outline-none transition placeholder:text-[#8b98a9] focus:border-[#2f78e6] focus:ring-4 focus:ring-[#2f78e6]/10"
              />
            </label>
            <label className="block text-sm font-semibold text-[#203653] sm:col-span-2">
              Work email
              <input
                name="fields[email]"
                type="email"
                autoComplete="email"
                required
                placeholder="jane@yourfirm.com.au"
                className="mt-1.5 min-h-12 w-full rounded-xl border border-[#ccd9eb] bg-white px-3.5 text-base font-normal text-[#13294b] outline-none transition placeholder:text-[#8b98a9] focus:border-[#2f78e6] focus:ring-4 focus:ring-[#2f78e6]/10"
              />
            </label>
            <label className="block text-sm font-semibold text-[#203653]">
              Mobile <span className="font-normal text-[#7d8999]">(optional)</span>
              <input
                name="fields[phone]"
                type="tel"
                autoComplete="tel"
                placeholder="04xx xxx xxx"
                className="mt-1.5 min-h-12 w-full rounded-xl border border-[#ccd9eb] bg-white px-3.5 text-base font-normal text-[#13294b] outline-none transition placeholder:text-[#8b98a9] focus:border-[#2f78e6] focus:ring-4 focus:ring-[#2f78e6]/10"
              />
            </label>
            <label className="block text-sm font-semibold text-[#203653]">
              Law firm <span className="font-normal text-[#7d8999]">(optional)</span>
              <input
                name="fields[company]"
                autoComplete="organization"
                placeholder="Your firm"
                className="mt-1.5 min-h-12 w-full rounded-xl border border-[#ccd9eb] bg-white px-3.5 text-base font-normal text-[#13294b] outline-none transition placeholder:text-[#8b98a9] focus:border-[#2f78e6] focus:ring-4 focus:ring-[#2f78e6]/10"
              />
            </label>
          </div>

          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-[#e0e8f3] bg-[#fbfcfe] p-3.5 text-sm leading-relaxed text-[#52647e]">
            <input
              type="checkbox"
              checked={wantsUpdates}
              onChange={(event) => setWantsUpdates(event.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[#2f78e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f78e6]"
            />
            <span>
              I’d also like occasional Intaleks tips and campaign emails. I can unsubscribe at any time.
              <span className="mt-1 block text-xs text-[#7d8999]">Optional. Leave unticked if you only want the guide.</span>
            </span>
          </label>

          <button
            type="submit"
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2f78e6] px-5 py-3 text-base font-extrabold text-white shadow-[0_10px_24px_rgba(47,120,230,0.24)] transition hover:bg-[#1f63cb] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#13294b]"
          >
            Preview the guide request
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </button>
          <p className="mt-3 text-center text-xs leading-relaxed text-[#718096]">
            Demo only. Connecting MailerLite will enable guide delivery and the optional email sequence.
          </p>
        </form>
      )}
    </div>
  );
}

function SectionHeading({ eyebrow, title, text, id }: { eyebrow: string; title: string; text?: string; id?: string }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#2f78e6] sm:text-sm">{eyebrow}</p>
      <h2 id={id} className="mt-3 text-[clamp(28px,4vw,44px)] font-extrabold leading-[1.08] tracking-[-0.035em] text-[#13294b]">{title}</h2>
      {text ? <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#596b83] sm:text-lg">{text}</p> : null}
    </div>
  );
}

export default function FamilyLawyersLanding() {
  return (
    <div className="min-h-screen bg-white text-[#13294b]">
      <Navbar />

      <main>
        <section id="free-guide" className="relative isolate scroll-mt-20 overflow-hidden bg-[linear-gradient(145deg,#f4f8ff_0%,#eaf2ff_55%,#f8fbff_100%)]" aria-labelledby="family-lawyers-title">
          <div className="pointer-events-none absolute -right-32 -top-36 -z-10 h-[28rem] w-[28rem] rounded-full bg-[#cfe0ff]/50 blur-3xl" aria-hidden="true" />
          <div className="mx-auto grid max-w-[1320px] items-center gap-11 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1.03fr)_minmax(390px,0.97fr)] lg:gap-14 lg:px-12 lg:py-20 xl:gap-20">
            <div className="min-w-0">
              <div className="mb-5 flex flex-wrap items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.15em] text-[#2f78e6] sm:text-sm">
                <span className="rounded-full bg-[#2f78e6] px-3 py-1.5 text-[10px] tracking-[0.13em] text-white sm:text-xs">Free guide</span>
                For family lawyers
              </div>
              <h1 id="family-lawyers-title" className="max-w-[16ch] text-[clamp(38px,6vw,72px)] font-black leading-[0.99] tracking-[-0.05em] text-[#13294b]">
                Not every property settlement starts with a <span className="text-[#2f78e6]">$5,000 valuation.</span>
              </h1>
              <p className="mt-6 max-w-[58ch] text-base leading-relaxed text-[#435570] sm:text-lg lg:text-xl">
                Help clients understand business value before mediation. Start with a practical guide to checking the business information.
              </p>

              <div className="mt-8">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#13294b] sm:text-sm">Inside the free guide</p>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-x-5">
                  {guidePoints.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-sm font-semibold leading-relaxed text-[#273d5c] sm:text-base">
                      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#deebff] text-[#2f78e6]">
                        <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={3} />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex items-center gap-3 border-t border-[#d5e1f2] pt-6 sm:mt-9">
                <Image src="/family-lawyers/aleks-todorovic.jpg" alt="Aleks Todorovic" width={56} height={56} className="h-14 w-14 rounded-full border-[3px] border-[#2f78e6] object-cover" />
                <p className="text-sm leading-relaxed text-[#52647e]">
                  Written by <strong className="text-[#13294b]">Aleks Todorovic</strong>, Founder and CEO
                  <br />Chartered Accountant &amp; Executive Business Valuer
                </p>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[590px] min-w-0 pb-3 lg:mx-0 lg:justify-self-end">
              <div className="relative mx-auto mb-[-36px] h-48 max-w-sm sm:mb-[-48px] sm:h-56">
                <Image
                  src="/family-lawyers/lawyers-guide-page-2.jpg"
                  alt="Inside page of the Family Lawyer’s Guide to Business Valuations"
                  width={340}
                  height={440}
                  className="absolute left-1/2 top-8 z-0 w-[38%] -translate-x-[6%] rotate-[7deg] rounded-lg shadow-[0_20px_42px_rgba(19,41,75,0.2)]"
                  sizes="(max-width: 640px) 34vw, 170px"
                />
                <Image
                  src="/family-lawyers/lawyers-guide-cover.jpg"
                  alt="Cover of the Family Lawyer’s Guide to Business Valuations"
                  width={340}
                  height={440}
                  priority
                  className="absolute left-1/2 top-0 z-10 w-[42%] -translate-x-[72%] -rotate-[5deg] rounded-lg shadow-[0_22px_48px_rgba(19,41,75,0.25)]"
                  sizes="(max-width: 640px) 38vw, 190px"
                />
              </div>
              <GuideFormDemo />
            </div>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24" aria-labelledby="value-first-step">
          <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.17em] text-[#2f78e6] sm:text-sm">A practical first step</p>
              <h2 id="value-first-step" className="mt-3 max-w-[19ch] text-[clamp(30px,4vw,48px)] font-extrabold leading-[1.08] tracking-[-0.035em] text-[#13294b]">
                When a business is part of a property settlement, its value matters.
              </h2>
              <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-[#596b83] sm:text-lg">
                A formal valuation can add thousands to a client’s legal costs. For suitable matters, Intaleks offers a practical preliminary indication of business value before further valuation work is considered.
              </p>
              <div className="mt-7 flex flex-col gap-3 min-[420px]:flex-row">
                <Link href="/calculator" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#2f78e6] px-5 py-3 text-center text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(47,120,230,0.22)] transition hover:bg-[#1f63cb] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#13294b]">
                  Explore the valuation <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
                <a href="/valuation-sample.pdf" target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#c8d7ec] bg-white px-5 py-3 text-center text-sm font-bold text-[#193657] transition hover:bg-[#f4f8ff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2f78e6]">
                  View a sample report
                </a>
              </div>
            </div>

            <div className="rounded-[24px] border border-[#dce6f4] bg-[linear-gradient(150deg,#f6f9ff,#edf4ff)] p-5 sm:p-7">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#2f78e6]">Online business valuation</p>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="text-5xl font-black tracking-[-0.06em] text-[#13294b] sm:text-6xl">$495</span>
                <span className="text-sm font-semibold text-[#68788f]">AUD, one-off</span>
              </div>
              <ul className="mt-6 grid gap-3.5">
                {["A handful of key financial figures", "10 questions with video guidance", "A downloadable preliminary report"].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm font-semibold text-[#273d5c] sm:text-base">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#2f78e6] shadow-sm"><Check aria-hidden="true" className="h-4 w-4" strokeWidth={3} /></span>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-6 border-t border-[#d5e1f2] pt-5 text-xs leading-relaxed text-[#61718a]">
                Preliminary guidance only. It is not an independent expert valuation and may not suit a disputed or complex matter.
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#f5f8fd] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24" aria-labelledby="three-steps-title">
          <div className="mx-auto max-w-6xl">
            <SectionHeading id="three-steps-title" eyebrow="A clearer path" title="Three steps to a clearer picture" />
            <div className="mt-10 grid gap-4 md:grid-cols-3 md:gap-5">
              {steps.map((step) => (
                <article key={step.number} className="group relative overflow-hidden rounded-[20px] border border-[#dce6f4] bg-white p-6 shadow-[0_12px_32px_rgba(19,41,75,0.05)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_20px_42px_rgba(19,41,75,0.1)] sm:p-7">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e7f0ff] text-sm font-black tracking-wide text-[#2f78e6]">{step.number}</span>
                  <h3 className="mt-5 text-xl font-extrabold tracking-[-0.02em] text-[#13294b]">{step.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#596b83] sm:text-base">{step.text}</p>
                  <div className="absolute -bottom-8 -right-5 h-24 w-24 rounded-full border-[14px] border-[#f3f7fd] transition group-hover:border-[#eaf2ff]" aria-hidden="true" />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24" aria-labelledby="suitability-title">
          <div className="mx-auto max-w-6xl">
            <SectionHeading
              eyebrow="Choosing the right level of valuation"
              title="When may Intaleks be suitable?"
              text="The right approach depends on the business, the records available and what the matter requires."
            />
            <div className="mt-10 grid gap-4 lg:grid-cols-2 lg:gap-6">
              <div className="rounded-[22px] border border-[#cfe1fb] bg-[#f4f8ff] p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#2f78e6] shadow-sm"><Check aria-hidden="true" className="h-5 w-5" strokeWidth={2.5} /></span>
                  <h3 className="text-xl font-extrabold text-[#13294b] sm:text-2xl">Intaleks may suit</h3>
                </div>
                <ul className="mt-6 grid gap-4 text-sm leading-relaxed text-[#425570] sm:text-base">
                  {["An initial indication before mediation or settlement discussions", "A straightforward business with reliable financial information", "Early conversations about whether further valuation work is needed"].map((item) => (
                    <li key={item} className="flex gap-3"><Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#2f78e6]" strokeWidth={2.8} />{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[22px] border border-[#dce3ec] bg-[#f8fafc] p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#62748b] shadow-sm"><CircleHelp aria-hidden="true" className="h-5 w-5" /></span>
                  <h3 className="text-xl font-extrabold text-[#13294b] sm:text-2xl">A formal valuation may be more appropriate</h3>
                </div>
                <ul className="mt-6 grid gap-4 text-sm leading-relaxed text-[#52647e] sm:text-base">
                  {["The value is disputed or independent expert evidence is required", "Records are incomplete or the business structure is complex", "The matter needs a comprehensive independent valuation report"].map((item) => (
                    <li key={item} className="flex gap-3"><ArrowRight aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#68788f]" />{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[linear-gradient(145deg,#f4f8ff,#edf4ff)] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24" aria-labelledby="why-intaleks-title">
          <div className="mx-auto max-w-6xl">
            <SectionHeading id="why-intaleks-title" eyebrow="Online valuation guidance" title="A practical tool for early discussions" text="Built to help make an initial business value assessment clearer and easier to complete." />
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {reasons.map(({ icon: Icon, title: reasonTitle, text }) => (
                <article key={reasonTitle} className="rounded-[18px] border border-[#dce6f4] bg-white p-5 shadow-[0_10px_26px_rgba(19,41,75,0.045)] sm:p-6">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e8f1ff] text-[#2f78e6]"><Icon aria-hidden="true" className="h-5 w-5" /></span>
                  <h3 className="mt-4 text-lg font-extrabold tracking-[-0.02em] text-[#13294b]">{reasonTitle}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#596b83]">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24" aria-labelledby="how-it-works-title">
          <div className="mx-auto max-w-6xl">
            <SectionHeading eyebrow="Straightforward by design" title="How does it work?" text="A few financial figures, 10 questions and step-by-step video guidance." />
            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {[
                ["01", "Enter your numbers", "Add key figures from the profit and loss statements and balance sheets for the last three financial years."],
                ["02", "Answer 10 questions", "Tell us about the business, with instructional videos to guide you through the assessment."],
                ["03", "Get your report", "Download the preliminary valuation report when the assessment is complete."],
              ].map(([number, titleText, body]) => (
                <article key={number} className="rounded-[18px] border border-[#dce6f4] bg-white p-6 sm:p-7">
                  <p className="text-xs font-black tracking-[0.16em] text-[#2f78e6]">STEP {number}</p>
                  <h3 className="mt-3 text-xl font-extrabold text-[#13294b]">{titleText}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#596b83] sm:text-base">{body}</p>
                </article>
              ))}
            </div>
            <div className="mt-6 rounded-[20px] bg-[#13294b] px-5 py-7 text-center text-white sm:px-8 sm:py-9">
              <p className="text-xl font-extrabold leading-snug sm:text-2xl">A few numbers. 10 questions. A preliminary valuation in about 10–20 minutes.</p>
              <p className="mt-2 text-sm leading-relaxed text-[#c8d8ef] sm:text-base">No lengthy appointments. No waiting weeks for an initial report.</p>
            </div>

            <div id="video-demo" className="scroll-mt-24 pt-16 sm:pt-20">
              <SectionHeading eyebrow="See it before you recommend it" title="Watch how Intaleks works" text="Preview the online assessment and the steps a client will complete." />
              <div className="mx-auto mt-7 max-w-4xl overflow-hidden rounded-[22px] border border-[#dce6f4] bg-[#102947] shadow-[0_24px_60px_rgba(19,41,75,0.18)]">
                <video
                  controls
                  playsInline
                  preload="metadata"
                  poster="/aleks-home-hero.jpeg"
                  className="aspect-video w-full bg-[#102947]"
                  aria-label="Intaleks valuation walkthrough"
                >
                  <source src="/intaleks-valuation-walkthrough.mp4" type="video/mp4" />
                  Your browser does not support the video. You can <a href="/intaleks-valuation-walkthrough.mp4">download the walkthrough video</a> instead.
                </video>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#f5f8fd] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24" aria-labelledby="aleks-title">
          <div className="mx-auto grid max-w-5xl items-center gap-8 rounded-[26px] border border-[#dce6f4] bg-white p-6 shadow-[0_18px_50px_rgba(19,41,75,0.07)] sm:p-9 md:grid-cols-[240px_1fr] md:gap-10 lg:p-12">
            <div className="mx-auto w-full max-w-[220px]">
              <Image src="/family-lawyers/aleks-todorovic.jpg" alt="Aleks Todorovic, Intaleks founder and CEO" width={440} height={440} className="aspect-square w-full rounded-full border-[7px] border-[#e8f1ff] object-cover shadow-[0_14px_34px_rgba(19,41,75,0.14)]" />
              <p className="mt-4 text-center text-base font-extrabold text-[#13294b]">Aleks Todorovic</p>
              <p className="mt-1 text-center text-xs leading-relaxed text-[#66768c]">Founder and CEO<br />Chartered Accountant &amp; Executive Business Valuer</p>
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.17em] text-[#2f78e6]">Why trust Intaleks?</p>
              <h2 id="aleks-title" className="mt-3 text-[clamp(28px,4vw,42px)] font-extrabold leading-[1.08] tracking-[-0.035em] text-[#13294b]">Valuation experience behind the technology</h2>
              <p className="mt-4 text-base leading-relaxed text-[#596b83] sm:text-lg">Intaleks was developed by Aleks Todorovic, an Australian accountant and professional business valuer with more than 25 years of experience, including business valuations for divorce and property settlements.</p>
              <p className="mt-3 text-base leading-relaxed text-[#596b83] sm:text-lg">The online assessment brings valuation principles into a guided, easy-to-use tool for an initial understanding of business value.</p>
            </div>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24" aria-labelledby="compare-title">
          <div className="mx-auto max-w-5xl">
            <SectionHeading id="compare-title" eyebrow="Choosing the right valuation" title="Online guidance or formal valuation?" text="Intaleks is not an independent expert valuation and does not replace one where required." />
            <div className="mt-9 grid gap-4 md:grid-cols-2 md:gap-5">
              <article className="overflow-hidden rounded-[20px] border border-[#cfe1fb] bg-white shadow-[0_14px_36px_rgba(19,41,75,0.06)]">
                <div className="bg-[#2f78e6] px-5 py-4 text-white sm:px-6">
                  <p className="text-xs font-bold uppercase tracking-[0.13em] text-white/75">Preliminary online estimate</p>
                  <h3 className="mt-1 text-2xl font-extrabold">Intaleks</h3>
                </div>
                <dl className="divide-y divide-[#e5ebf3] px-5 sm:px-6">
                  {[["Cost", "$495"], ["Process", "Online assessment"], ["Report", "Preliminary guidance report"], ["May suit", "Initial understanding for suitable matters"]].map(([label, value]) => (
                    <div key={label} className="grid grid-cols-[88px_1fr] gap-3 py-3.5 text-sm sm:grid-cols-[100px_1fr] sm:text-base">
                      <dt className="font-bold text-[#13294b]">{label}</dt><dd className="text-[#596b83]">{value}</dd>
                    </div>
                  ))}
                </dl>
              </article>
              <article className="overflow-hidden rounded-[20px] border border-[#dce3ec] bg-white shadow-[0_14px_36px_rgba(19,41,75,0.06)]">
                <div className="bg-[#13294b] px-5 py-4 text-white sm:px-6">
                  <p className="text-xs font-bold uppercase tracking-[0.13em] text-white/65">Independent engagement</p>
                  <h3 className="mt-1 text-2xl font-extrabold">Formal business valuer</h3>
                </div>
                <dl className="divide-y divide-[#e5ebf3] px-5 sm:px-6">
                  {[["Cost", "Quoted to suit the requirements"], ["Process", "Professional valuation engagement"], ["Report", "Comprehensive independent report"], ["May suit", "Complex, disputed or evidence matters"]].map(([label, value]) => (
                    <div key={label} className="grid grid-cols-[88px_1fr] gap-3 py-3.5 text-sm sm:grid-cols-[100px_1fr] sm:text-base">
                      <dt className="font-bold text-[#13294b]">{label}</dt><dd className="text-[#596b83]">{value}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            </div>
            <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-[20px] border border-[#dce6f4] bg-[#f4f8ff] p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <h3 className="font-extrabold text-[#13294b]">Need a formal independent valuation?</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#596b83]">Executive Business Valuers can assist with professional business valuations for divorce and property settlements.</p>
              </div>
              <a href="https://www.executivebusinessvaluers.com.au/" target="_blank" rel="noreferrer" className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-[#b9cbe4] bg-white px-4 py-2.5 text-center text-sm font-bold text-[#193657] transition hover:bg-[#eef4ff] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#2f78e6] sm:w-auto">
                Contact the valuation team <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>

        <section className="px-5 pb-16 sm:px-8 sm:pb-20 lg:px-12 lg:pb-24" aria-labelledby="guide-reminder-title">
          <div className="mx-auto flex max-w-5xl flex-col gap-5 rounded-[24px] border border-[#dce6f4] bg-white p-5 shadow-[0_14px_36px_rgba(19,41,75,0.07)] sm:flex-row sm:items-center sm:gap-7 sm:p-7">
            <Image src="/family-lawyers/lawyers-guide-cover.jpg" alt="The Family Lawyer’s Guide to Business Valuations cover" width={160} height={210} className="mx-auto w-24 shrink-0 -rotate-3 rounded-md shadow-[0_10px_24px_rgba(19,41,75,0.2)] sm:mx-0 sm:w-28" />
            <div className="flex-1 text-center sm:text-left">
              <h2 id="guide-reminder-title" className="text-xl font-extrabold text-[#13294b] sm:text-2xl">No matter in mind right now?</h2>
              <p className="mt-1 text-sm leading-relaxed text-[#596b83] sm:text-base">Keep the free guide on file: a practical checklist for matters involving a business.</p>
            </div>
            <a href="#free-guide" className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2f78e6] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#1f63cb] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#13294b] sm:w-auto">
              Get the free guide <ArrowDown aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
        </section>

        <section className="bg-[#13294b] px-5 py-16 text-center text-white sm:px-8 sm:py-20 lg:px-12 lg:py-24" aria-labelledby="final-cta-title">
          <div className="mx-auto max-w-3xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#9ec2ff]">Intaleks for family lawyers</p>
            <h2 id="final-cta-title" className="mt-3 text-[clamp(30px,5vw,50px)] font-extrabold leading-[1.08] tracking-[-0.04em]">Give clients a practical starting point</h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#cbd9ed] sm:text-lg">Help clients understand what a business could be worth before committing to further valuation work.</p>
            <p className="mt-5 text-sm font-bold text-white sm:text-base">10–20 minutes <span className="mx-2 text-[#7f9bc4]">·</span> 10 questions <span className="mx-2 text-[#7f9bc4]">·</span> Downloadable preliminary report</p>
            <Link href="/calculator" className="mt-7 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#2f78e6] px-6 py-3.5 text-base font-extrabold text-white shadow-[0_14px_30px_rgba(0,0,0,0.25)] transition hover:bg-[#4388f0] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto">
              Explore the valuation <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <p className="mt-4 text-xs italic text-[#b6c8e2]">Developed by an Australian professional business valuer.</p>
          </div>
        </section>

        <section className="border-t border-[#e5ebf3] bg-[#f8fafd] px-5 py-7 sm:px-8 lg:px-12" aria-label="Valuation disclaimer">
          <p className="mx-auto max-w-5xl text-xs leading-relaxed text-[#65758a] sm:text-sm">
            This page is general information only and is not legal, tax or financial advice. An Intaleks report is an automated preliminary estimate based on information entered by the user. It is not a formal independent expert valuation and may not be suitable where value is disputed or expert evidence is required. Seek advice from an appropriately qualified professional for your circumstances.
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
