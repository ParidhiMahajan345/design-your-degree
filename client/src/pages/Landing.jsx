import { Link } from "react-router-dom";

const STEPS = [
  {
    n: "01",
    title: "Register",
    body: "Create an account with your email to begin your application.",
  },
  {
    n: "02",
    title: "Fill your application",
    body: "Enter your academic record and statement of purpose. Save and return any time before you submit.",
  },
  {
    n: "03",
    title: "Track your status",
    body: "Follow your application as it moves through review, with updates from the admissions office.",
  },
];

export default function Landing() {
  return (
    <div>
      {/* Hero */}
      <section className="border-b border-ink/10 bg-parchment/60">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-[1.1fr_0.9fr] md:items-center md:py-28">
          <div>
            <p className="text-sm font-medium tracking-wide text-brass-dark">Jammu University · Admissions</p>
            <h1 className="mt-4 font-display text-5xl font-semibold leading-[1.1] text-ink md:text-6xl">
              Apply to the DYD Program
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-slate">
              Design Your Degree (DYD) is Jammu University's four-year undergraduate
              program under NEP 2020. Register below to submit your application and
              track its status online — no paperwork, no office visits.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/register"
                className="rounded-full bg-ink px-6 py-3 text-paper font-medium hover:bg-ink/85 transition-colors focus-ring"
              >
                Register to apply
              </Link>
              <Link
                to="/login"
                className="rounded-full border border-ink/20 px-6 py-3 text-ink font-medium hover:border-ink/50 transition-colors focus-ring"
              >
                Sign in
              </Link>
            </div>
          </div>

          {/* Ledger card visual */}
          <div className="relative mx-auto w-full max-w-sm">
            <div className="absolute -inset-3 rounded-3xl border border-brass/30" />
            <div className="relative rounded-2xl border border-ink/10 bg-paper p-7 shadow-[0_20px_60px_-25px_rgba(23,35,61,0.35)]">
              <div className="flex items-center justify-between border-b border-ink/10 pb-4">
                <span className="font-display text-lg text-ink">Applicant Record</span>
                <span className="grid h-9 w-9 place-items-center rounded-full border border-brass/50 text-brass-dark font-display text-sm">
                  D
                </span>
              </div>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-slate">Program</dt>
                  <dd className="font-medium text-ink">DYD · Jammu University</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-slate">Submitted</dt>
                  <dd className="font-medium text-ink">Today</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-slate">Status</dt>
                  <dd className="inline-flex items-center gap-1.5 rounded-full border border-forest/40 bg-forest/10 px-3 py-1 text-forest font-medium">
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    Approved
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="font-display text-3xl font-semibold text-ink">How to apply</h2>
        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.n} className="border-t border-ink/15 pt-5">
              <span className="font-display text-sm text-brass-dark">{step.n}</span>
              <h3 className="mt-2 font-display text-xl font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-slate leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* For registrars */}
      <section className="border-t border-ink/10 bg-ink">
        <div className="mx-auto max-w-6xl px-6 py-16 md:flex md:items-center md:justify-between">
          <div className="max-w-lg">
            <h2 className="font-display text-2xl font-semibold text-paper">
              Reviewing applications? Sign in to the admissions desk.
            </h2>
            <p className="mt-3 text-paper/70 leading-relaxed">
              Filter applications by status, review each one, and send updates to applicants directly.
            </p>
          </div>
          <Link
            to="/login"
            className="mt-6 inline-block rounded-full border border-paper/30 px-6 py-3 font-medium text-paper hover:bg-paper/10 transition-colors focus-ring md:mt-0"
          >
            Admissions sign in
          </Link>
        </div>
      </section>
    </div>
  );
}
