"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  Check,
  CircleHelp,
  FileCheck2,
  FileText,
  Scale,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";

const guidePath = "/divorce-separation/survival-kit.pdf";
const videoPath = "/intaleks-valuation-walkthrough.mp4";

const guidePoints = [
  "Five things to know before you settle",
  "Finding the key numbers in a profit and loss statement",
  "Adjusting the owner’s pay and reading the balance sheet",
  "A checklist and next step before mediation",
];

const questions = [
  "How much is our business actually worth?",
  "Could the business affect my property settlement?",
  "What if my former partner says the business isn’t worth much?",
  "Do I really need to spend $5,000 or more on a formal valuation?",
  "Can I get an indication of business value before mediation?",
];

const benefits = [
  {
    icon: FileText,
    title: "Find out what the business could be worth",
    text: "Get an estimated business value based on the information you provide.",
  },
  {
    icon: Scale,
    title: "Prepare for mediation",
    text: "Have a valuation report to discuss with your lawyer or mediator.",
  },
  {
    icon: Wallet,
    title: "Save on upfront costs",
    text: "Understand business value without immediately spending thousands on a formal valuation.",
  },
  {
    icon: Check,
    title: "Make informed decisions",
    text: "Better understand how the business could affect your property settlement.",
  },
  {
    icon: FileCheck2,
    title: "Get your report instantly",
    text: "Complete the online assessment and download your report straight away.",
  },
];

const comparisonRows = [
  ["Purpose", "Preliminary indication of business value", "Formal professional business valuation"],
  ["Cost", "$495", "Quoted based on requirements; pack lists from $5,000 + GST"],
  ["Process", "Online assessment", "Professional valuation engagement"],
  ["Report", "Instant downloadable report", "Comprehensive valuation report"],
  ["Suitable for", "Initial understanding and settlement preparation", "Complex matters, disputed values or expert evidence"],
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
          <FileText aria-hidden="true" className="h-4 w-4" />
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
            This is a local preview. No email was sent and no subscriber was added.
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
            The Divorce &amp; Business Valuation Survival Kit. Your five-page guide to understanding business value for property settlement, sent straight to your inbox once connected.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-[#203653]">
              First name
              <input name="fields[name]" autoComplete="given-name" required placeholder="Jane" className="mt-1.5 min-h-12 w-full rounded-xl border border-[#ccd9eb] bg-white px-3.5 text-base font-normal text-[#13294b] outline-none transition placeholder:text-[#8b98a9] focus:border-[#2f78e6] focus:ring-4 focus:ring-[#2f78e6]/10" />
            </label>
            <label className="block text-sm font-semibold text-[#203653]">
              Last name <span className="font-normal text-[#7d8999]">(optional)</span>
              <input name="fields[last_name]" autoComplete="family-name" placeholder="Smith" className="mt-1.5 min-h-12 w-full rounded-xl border border-[#ccd9eb] bg-white px-3.5 text-base font-normal text-[#13294b] outline-none transition placeholder:text-[#8b98a9] focus:border-[#2f78e6] focus:ring-4 focus:ring-[#2f78e6]/10" />
            </label>
            <label className="block text-sm font-semibold text-[#203653] sm:col-span-2">
              Email
              <input name="fields[email]" type="email" autoComplete="email" required placeholder="jane@example.com" className="mt-1.5 min-h-12 w-full rounded-xl border border-[#ccd9eb] bg-white px-3.5 text-base font-normal text-[#13294b] outline-none transition placeholder:text-[#8b98a9] focus:border-[#2f78e6] focus:ring-4 focus:ring-[#2f78e6]/10" />
            </label>
            <label className="block text-sm font-semibold text-[#203653]">
              Mobile <span className="font-normal text-[#7d8999]">(optional)</span>
              <input name="fields[phone]" type="tel" autoComplete="tel" placeholder="04xx xxx xxx" className="mt-1.5 min-h-12 w-full rounded-xl border border-[#ccd9eb] bg-white px-3.5 text-base font-normal text-[#13294b] outline-none transition placeholder:text-[#8b98a9] focus:border-[#2f78e6] focus:ring-4 focus:ring-[#2f78e6]/10" />
            </label>
            <label className="block text-sm font-semibold text-[#203653]">
              Who owns the business?
              <select name="fields[business_owner]" defaultValue="" className="mt-1.5 min-h-12 w-full rounded-xl border border-[#ccd9eb] bg-white px-3.5 text-base font-normal text-[#13294b] outline-none transition focus:border-[#2f78e6] focus:ring-4 focus:ring-[#2f78e6]/10">
                <option value="" disabled>Select an option</option>
                <option>I do</option>
                <option>My former partner does</option>
                <option>We both do</option>
                <option>Not sure yet</option>
              </select>
            </label>
          </div>

          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-[#e0e8f3] bg-[#fbfcfe] p-3.5 text-sm leading-relaxed text-[#52647e]">
            <input type="checkbox" checked={wantsUpdates} onChange={(event) => setWantsUpdates(event.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#2f78e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f78e6]" />
            <span>
              I’d also like occasional Intaleks tips and campaign emails. I can unsubscribe at any time.
              <span className="mt-1 block text-xs text-[#7d8999]">Optional. Leave unticked if you only want the guide.</span>
            </span>
          </label>

          <button type="submit" className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2f78e6] px-5 py-3 text-base font-extrabold text-white shadow-[0_10px_24px_rgba(47,120,230,0.24)] transition hover:bg-[#1f63cb] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#13294b]">
            Send me the free guide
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

export default function DivorceSeparationLanding() {
  return (
    <div className="min-h-screen bg-white text-[#13294b]">
      <Navbar />
      <main>
        <section id="free-guide" className="relative isolate scroll-mt-20 overflow-hidden bg-[linear-gradient(145deg,#f4f8ff_0%,#eaf2ff_55%,#f8fbff_100%)]" aria-labelledby="divorce-title">
          <div className="pointer-events-none absolute -right-32 -top-36 -z-10 h-[28rem] w-[28rem] rounded-full bg-[#cfe0ff]/50 blur-3xl" aria-hidden="true" />
          <div className="mx-auto grid max-w-[1320px] items-center gap-11 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1.03fr)_minmax(390px,0.97fr)] lg:gap-14 lg:px-12 lg:py-20 xl:gap-20">
            <div className="min-w-0">
              <div className="mb-5 flex flex-wrap items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.15em] text-[#2f78e6] sm:text-sm">
                <span className="rounded-full bg-[#2f78e6] px-3 py-1.5 text-[10px] tracking-[0.13em] text-white sm:text-xs">Free guide</span>
                Divorce and business value
              </div>
              <h1 id="divorce-title" className="max-w-[18ch] text-[clamp(38px,6vw,72px)] font-black leading-[0.99] tracking-[-0.05em] text-[#13294b]">
                Getting divorced? Knowing what the business is worth <span className="text-[#2f78e6]">could make all the difference in your settlement.</span>
              </h1>
              <p className="mt-6 max-w-[58ch] text-base leading-relaxed text-[#435570] sm:text-lg lg:text-xl">
                Whether you own the business or your former partner does, its value could have a big impact on your property settlement. Our free guide shows you what to check before you agree to anything.
              </p>
              <div className="mt-8 rounded-2xl border border-white/80 bg-white/75 p-5 shadow-sm backdrop-blur sm:p-6">
                <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#13294b]">Inside the free guide</p>
                <ul className="mt-4 grid gap-3 text-sm font-semibold leading-relaxed text-[#203653] sm:text-base">
                  {guidePoints.map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e3edfd] text-[#2f78e6]"><Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={3} /></span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-7 flex items-center gap-3">
                <Image src="/divorce-separation/aleks-todorovic.jpg" alt="Aleks Todorovic" width={56} height={56} className="h-14 w-14 shrink-0 rounded-full border-[3px] border-[#1870b8] object-cover" />
                <p className="text-sm leading-relaxed text-[#3b4a63]">Written by <strong className="text-[#13294b]">Aleks Todorovic</strong>, Founder and CEO<br />Chartered Accountant &amp; Executive Business Valuer</p>
              </div>
            </div>

            <div className="mx-auto w-full max-w-[500px] min-w-0">
              <div aria-hidden="true" className="relative z-0 mb-[-48px] h-[210px] sm:h-[240px]">
                <Image src="/divorce-separation/survival-kit-page-2.jpg" alt="" width={176} height={240} className="absolute left-1/2 top-6 w-[150px] -translate-x-[4%] rotate-[7deg] rounded-md shadow-[0_18px_40px_rgba(19,41,75,0.22)] sm:w-[176px]" />
                <Image src="/divorce-separation/survival-kit-cover.jpg" alt="" width={190} height={270} className="absolute left-1/2 top-0 w-[165px] -translate-x-[80%] -rotate-[5deg] rounded-md shadow-[0_24px_50px_rgba(19,41,75,0.3)] sm:w-[190px]" />
              </div>
              <GuideFormDemo />
            </div>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="mx-auto grid max-w-[1200px] items-center gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)] lg:gap-16">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#2f78e6] sm:text-sm">Don’t guess</p>
              <h2 className="mt-3 text-[clamp(30px,4.2vw,48px)] font-black leading-[1.08] tracking-[-0.035em]">You wouldn’t guess what your home is worth. So why guess what a business is worth?</h2>
              <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-[#3b4a63] sm:text-lg">Knowing the potential value of the business can help you prepare for mediation and make informed decisions about your financial future.</p>
              <p className="mt-4 text-base font-extrabold text-[#13294b] sm:text-lg">And you don’t need to spend thousands of dollars to get started.</p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link href="/calculator" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#2f78e6] px-5 py-3 text-center text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(47,120,230,0.24)] transition hover:bg-[#1f63cb] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#13294b]">Find out what the business could be worth</Link>
                <a href="/valuation-sample.pdf" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#cddcf6] bg-white px-5 py-3 text-sm font-extrabold text-[#13294b] transition hover:bg-[#f5f8fe] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2f78e6]">View sample report</a>
              </div>
            </div>
            <div className="rounded-[24px] border border-[#dfe7f3] bg-white p-6 shadow-[0_24px_60px_rgba(19,41,75,0.12)] sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2f78e6]">Online business valuation</p>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5"><span className="text-6xl font-black leading-none tracking-[-0.04em] text-[#13294b]">$495</span><span className="text-sm font-semibold text-[#5a6a84]">AUD, one-off</span></div>
              <ul className="mt-6 grid gap-3.5 text-sm font-semibold leading-relaxed text-[#13294b] sm:text-base">
                {["A handful of key financial numbers", "Just 10 questions, with video guides", "Report ready in 10–20 minutes"].map((item) => <li key={item} className="flex items-center gap-3"><span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e3edfd] text-[#2f78e6]"><Check aria-hidden="true" className="h-4 w-4" strokeWidth={3} /></span>{item}</li>)}
              </ul>
              <div className="mt-7 flex items-center gap-4 border-t border-[#e6edf8] pt-6">
                <Image src="/divorce-separation/aleks-todorovic.jpg" alt="Aleks Todorovic" width={76} height={76} className="h-[76px] w-[76px] shrink-0 rounded-full border-4 border-[#1870b8] object-cover" />
                <div><p className="font-extrabold text-[#13294b]">Aleks Todorovic</p><p className="mt-1 text-sm leading-relaxed text-[#5a6a84]">Founder and CEO<br />Chartered Accountant &amp; Executive Business Valuer</p></div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[linear-gradient(180deg,#f5f8fe_0%,#eef4fd_100%)] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="mx-auto max-w-[1200px]">
            <SectionHeading eyebrow="A business can be hard to agree on" title="The business is often the hardest asset to agree on" text="The house has a listing price to point to. The business doesn’t. Its value depends on what it really earns, which costs are personal and what the owner is paid. Whoever runs it usually knows far more than the other partner." />
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {[
                ["Understand the process", "Read the free guide to learn how a business is valued and what can change the number."],
                ["Discover the business value", "Use Intaleks to get an initial indication before negotiations begin."],
                ["Get expert advice", "If you need a formal business valuation, Executive Business Valuers can help."],
              ].map(([titleText, body], index) => <article key={titleText} className="rounded-2xl border border-[#dfe7f3] bg-white p-6 shadow-[0_10px_28px_rgba(19,41,75,0.05)] sm:p-7"><p className="text-sm font-extrabold text-[#2f78e6]">0{index + 1}</p><h3 className="mt-3 text-xl font-extrabold leading-snug text-[#13294b]">{titleText}</h3><p className="mt-2 text-sm leading-relaxed text-[#3b4a63] sm:text-base">{body}</p></article>)}
            </div>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="mx-auto max-w-[1080px]">
            <SectionHeading eyebrow="Sound familiar?" title="You might be asking yourself:" />
            <div className="mt-9 grid gap-3 sm:grid-cols-2">
              {questions.map((question) => <div key={question} className="flex items-start gap-3 rounded-2xl border border-[#dfe7f3] bg-[#f5f8fe] p-5 text-sm font-bold leading-relaxed text-[#13294b] sm:text-base"><CircleHelp aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#2f78e6]" />{question}</div>)}
            </div>
            <p className="mx-auto mt-9 max-w-3xl text-center text-lg font-extrabold leading-relaxed text-[#13294b] sm:text-xl">You don’t necessarily need to start with an expensive formal valuation to begin understanding what a business could be worth.</p>
          </div>
        </section>

        <section className="bg-[linear-gradient(180deg,#f5f8fe_0%,#eef4fd_100%)] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="mx-auto max-w-[1200px]">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#2f78e6] sm:text-sm">A more affordable way to understand business value</p>
            <h2 className="mt-3 max-w-[22ch] text-[clamp(32px,4.5vw,52px)] font-black leading-[1.07] tracking-[-0.04em] text-[#13294b]">Introducing Intaleks: online business valuations for $495</h2>
            <p className="mt-5 max-w-[70ch] text-base leading-relaxed text-[#3b4a63] sm:text-lg">Enter a handful of key financial numbers and answer a few questions about the business. Easy-to-follow instructional videos guide you as you go. In 10–20 minutes, your preliminary valuation report is ready to download.</p>
            <h3 className="mt-10 text-xl font-extrabold text-[#13294b]">For just $495, you can:</h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {benefits.map(({ icon: Icon, title: benefitTitle, text }) => <article key={benefitTitle} className="rounded-2xl border border-[#dfe7f3] bg-white p-5 shadow-[0_10px_28px_rgba(19,41,75,0.05)] sm:p-6"><span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#2f78e6] text-white"><Icon aria-hidden="true" className="h-5 w-5" /></span><h4 className="mt-4 text-base font-extrabold leading-snug text-[#13294b]">{benefitTitle}</h4><p className="mt-2 text-sm leading-relaxed text-[#3b4a63]">{text}</p></article>)}
            </div>
            <Link href="/calculator" className="mt-7 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#2f78e6] px-5 py-3 text-center text-base font-extrabold text-white shadow-[0_10px_24px_rgba(47,120,230,0.24)] transition hover:bg-[#1f63cb] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#13294b] sm:w-auto">Find out what the business could be worth</Link>
          </div>
        </section>

        <section id="video-demo" className="scroll-mt-20 px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="mx-auto max-w-[1200px]">
            <SectionHeading eyebrow="How it works" title="How does it work?" />
            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {[
                ["Enter your numbers", "Simply enter a handful of key financial figures."],
                ["Answer just 10 questions", "Tell us a little about the business. Instructional videos guide you as you go."],
                ["Get your report instantly", "Download your estimated business valuation report as soon as you’re finished."],
              ].map(([titleText, body], index) => <article key={titleText} className="rounded-2xl border border-[#dfe7f3] bg-white p-6 sm:p-7"><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#2f78e6]">Step {index + 1}</p><h3 className="mt-2 text-xl font-extrabold text-[#13294b]">{titleText}</h3><p className="mt-2 text-sm leading-relaxed text-[#3b4a63] sm:text-base">{body}</p></article>)}
            </div>
            <div className="mt-6 rounded-2xl bg-[#13294b] px-5 py-7 text-center text-white sm:px-8"><p className="text-xl font-black leading-snug sm:text-2xl">A few numbers. Just 10 questions. Your business valuation in 10–20 minutes.</p><p className="mt-2 text-sm font-semibold text-[#bfd0ee] sm:text-base">No lengthy appointments. No waiting weeks or months for a report.</p></div>
            <div className="mt-12">
              <h3 className="text-center text-2xl font-black tracking-tight text-[#13294b] sm:text-3xl">Watch how it works</h3>
              <p className="mx-auto mt-2 max-w-xl text-center text-sm leading-relaxed text-[#3b4a63] sm:text-base">See the online valuation from start to finish before you begin.</p>
              <video controls playsInline preload="metadata" className="mt-6 aspect-video w-full overflow-hidden rounded-2xl bg-[#13294b] shadow-[0_24px_60px_rgba(19,41,75,0.2)]" aria-label="Intaleks business valuation walkthrough">
                <source src={videoPath} type="video/mp4" />
                Your browser does not support embedded video. <a href={videoPath}>Download the walkthrough</a>.
              </video>
            </div>
          </div>
        </section>

        <section className="bg-[linear-gradient(180deg,#f5f8fe_0%,#eef4fd_100%)] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="mx-auto grid max-w-[1080px] items-center gap-9 md:grid-cols-[280px_minmax(0,1fr)] md:gap-14">
            <div className="text-center">
              <Image src="/divorce-separation/aleks-todorovic.jpg" alt="Aleks Todorovic, Founder and CEO of Intaleks" width={280} height={280} className="mx-auto h-56 w-56 rounded-full border-[6px] border-[#1870b8] object-cover shadow-[0_24px_50px_rgba(19,41,75,0.2)] sm:h-[280px] sm:w-[280px]" />
              <p className="mt-4 text-xl font-black text-[#13294b]">Aleks Todorovic</p><p className="mt-1 text-sm leading-relaxed text-[#5a6a84]">Founder and CEO<br />Chartered Accountant &amp;<br />Executive Business Valuer</p>
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#2f78e6] sm:text-sm">Why trust Intaleks?</p>
              <h2 className="mt-3 text-[clamp(30px,4vw,46px)] font-black leading-[1.08] tracking-[-0.035em] text-[#13294b]">Real valuation experience behind the technology</h2>
              <p className="mt-5 text-base leading-relaxed text-[#3b4a63] sm:text-lg">Intaleks was developed by Aleks Todorovic, an Australian accountant and professional business valuer with over 25 years of experience.</p>
              <p className="mt-3 text-base leading-relaxed text-[#3b4a63] sm:text-lg">As Director and Principal Valuer of Executive Business Valuers, Aleks has experience valuing businesses for divorce and property settlements.</p>
              <p className="mt-3 text-base leading-relaxed text-[#3b4a63] sm:text-lg">Having seen how expensive formal valuations can be, Aleks created Intaleks to offer a simpler, more affordable way to understand what a business could be worth.</p>
              <p className="mt-5 text-lg font-extrabold leading-relaxed text-[#13294b]">Professional valuation experience combined with easy-to-use online technology.</p>
            </div>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="mx-auto max-w-[1000px]">
            <SectionHeading eyebrow="Choosing the right valuation" title="Do you need a $495 online valuation or a formal business valuation?" text="Not every property settlement requires the same level of valuation." />
            <div className="mt-9 grid gap-4 md:hidden">
              {comparisonRows.map(([label, intaleks, formal]) => <article key={label} className="rounded-2xl border border-[#dfe7f3] bg-white p-5 shadow-sm"><h3 className="font-extrabold text-[#13294b]">{label}</h3><div className="mt-3 grid gap-3"><div className="rounded-xl bg-[#f1f6ff] p-3"><p className="text-xs font-extrabold uppercase tracking-wide text-[#2f78e6]">Intaleks</p><p className="mt-1 text-sm leading-relaxed text-[#3b4a63]">{intaleks}</p></div><div className="rounded-xl bg-[#f5f6f8] p-3"><p className="text-xs font-extrabold uppercase tracking-wide text-[#13294b]">Expert business valuer</p><p className="mt-1 text-sm leading-relaxed text-[#3b4a63]">{formal}</p></div></div></article>)}
            </div>
            <div className="mt-9 hidden overflow-hidden rounded-2xl border border-[#dfe7f3] md:block">
              <table className="w-full border-collapse text-left text-sm lg:text-base">
                <thead><tr><th className="w-[22%] bg-[#f5f8fe] p-4" scope="col"></th><th className="w-[39%] bg-[#2f78e6] p-4 text-lg font-black text-white" scope="col">Intaleks</th><th className="w-[39%] bg-[#13294b] p-4 text-lg font-black text-white" scope="col">Expert Business Valuer</th></tr></thead>
                <tbody>{comparisonRows.map(([label, intaleks, formal]) => <tr key={label} className="border-t border-[#e5ebf3]"><th scope="row" className="bg-[#f5f8fe] p-4 font-extrabold text-[#13294b]">{label}</th><td className="p-4 leading-relaxed text-[#3b4a63]">{intaleks}</td><td className="p-4 leading-relaxed text-[#3b4a63]">{formal}</td></tr>)}</tbody>
              </table>
            </div>
            <p className="mt-4 text-center text-xs leading-relaxed text-[#718096]">A preliminary online estimate may not be suitable for disputed values or matters requiring independent expert evidence. Discuss the appropriate valuation with your lawyer.</p>
          </div>
        </section>

        <section className="px-5 pb-16 sm:px-8 sm:pb-20 lg:px-12 lg:pb-24">
          <div className="mx-auto flex max-w-[1000px] flex-col gap-5 rounded-[24px] border border-[#dfe7f3] bg-[#f5f8fe] p-6 sm:p-9 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0 md:max-w-[680px]"><h2 className="text-2xl font-black tracking-tight text-[#13294b] sm:text-3xl">Need a formal business valuation?</h2><p className="mt-3 text-sm leading-relaxed text-[#3b4a63] sm:text-base">If your circumstances require a comprehensive independent valuation, Executive Business Valuers can assist with divorce and property settlement matters, including matters requiring independent expert evidence.</p></div>
            <a href="https://www.executivebusinessvaluers.com.au/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 w-full shrink-0 items-center justify-center rounded-xl border border-[#13294b] bg-white px-5 py-3 text-center text-sm font-extrabold text-[#13294b] transition hover:bg-[#edf3ff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2f78e6] md:w-auto">Enquire about a formal valuation</a>
          </div>
        </section>

        <section className="px-5 pb-16 sm:px-8 sm:pb-20 lg:px-12 lg:pb-24">
          <div className="mx-auto flex max-w-[900px] flex-col items-center gap-5 rounded-[24px] border border-[#dfe7f3] bg-white p-6 shadow-[0_14px_36px_rgba(19,41,75,0.08)] sm:p-8 md:flex-row">
            <Image src="/divorce-separation/survival-kit-cover.jpg" alt="Cover of The Divorce & Business Valuation Survival Kit" width={96} height={136} className="w-20 shrink-0 rounded shadow-[0_10px_24px_rgba(19,41,75,0.2)] sm:w-24" />
            <div className="min-w-0 flex-1 text-center md:text-left"><h2 className="text-xl font-black leading-snug text-[#13294b] sm:text-2xl">Not ready for a valuation yet?</h2><p className="mt-2 text-sm leading-relaxed text-[#3b4a63] sm:text-base">Start with the free guide: five things to know before you settle, plus a checklist for mediation.</p></div>
            <a href="#free-guide" className="inline-flex min-h-12 w-full shrink-0 items-center justify-center rounded-xl bg-[#2f78e6] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#1f63cb] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#13294b] md:w-auto">Get the free guide</a>
          </div>
        </section>

        <section className="bg-[#13294b] px-5 py-16 text-center text-white sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="mx-auto max-w-[860px]">
            <h2 className="text-[clamp(32px,5vw,50px)] font-black leading-[1.1] tracking-[-0.035em]">Do you know what the business is worth before your property settlement?</h2>
            <p className="mt-5 text-base leading-relaxed text-[#cfdcf3] sm:text-lg">Whether the business belongs to you or your former partner, its value could affect your property settlement. Knowing what it could be worth may help you approach negotiations with greater confidence.</p>
            <p className="mt-4 text-base font-bold text-white sm:text-lg">Start with an affordable preliminary business valuation for just $495.</p>
            <Link href="/calculator" className="mt-7 inline-flex min-h-14 w-full items-center justify-center rounded-xl bg-[#2f78e6] px-6 py-4 text-base font-black text-white shadow-[0_12px_30px_rgba(0,0,0,0.25)] transition hover:bg-[#1f63cb] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto sm:text-lg">Get my business valuation – $495</Link>
            <p className="mt-5 text-sm italic text-[#9fb6e0]">Developed by an Australian professional business valuer.</p>
            <div className="mt-7 inline-flex max-w-2xl items-start gap-2 rounded-xl border border-white/15 bg-white/5 p-3 text-left text-xs leading-relaxed text-[#cfdcf3]"><ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />Intaleks provides a preliminary guidance-only estimate, not legal, tax or financial advice, and not a formal independent expert valuation. It may not be suitable where a business value is disputed or expert evidence is required.</div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
