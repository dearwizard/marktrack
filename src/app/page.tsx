import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 pb-20 pt-28">
      <section className="rounded-[32px] border border-zinc-200 bg-white p-10 shadow-sm sm:p-14 lg:p-16">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center lg:gap-16">
          <div className="space-y-8">
            <div className="space-y-4">
              <p className="text-sm uppercase tracking-[0.32em] text-sky-600">Marketing made measurable</p>
              <h1 className="text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl">
                Track every field visit, empower marketers, and keep admin teams aligned.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-zinc-600">
                MarkTrack is a lightweight website for marketing teams to submit activity reports, review data, and manage access with Firebase-based logins.
              </p>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row">
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-3xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-700"
              >
                Sign in
              </Link>
            </div>
          </div>

          <div className="rounded-[28px] bg-slate-50 p-8 shadow-[0_20px_80px_rgba(15,23,42,0.08)]">
            <div className="rounded-[24px] border border-zinc-200 bg-white p-6 shadow-sm">
              <p className="text-sm uppercase tracking-[0.32em] text-sky-600">Quick overview</p>
              <div className="mt-6 space-y-4">
                <div className="rounded-3xl bg-sky-50 p-4">
                  <p className="text-sm font-medium text-sky-800">Role-based workspaces</p>
                  <p className="mt-2 text-sm text-zinc-600">Give marketers and admins separate access to the tools they need.</p>
                </div>
                <div className="rounded-3xl bg-emerald-50 p-4">
                  <p className="text-sm font-medium text-emerald-800">Activity reporting</p>
                  <p className="mt-2 text-sm text-zinc-600">Capture activities, institutions, and outcomes from the field.</p>
                </div>
                <div className="rounded-3xl bg-orange-50 p-4">
                  <p className="text-sm font-medium text-orange-800">Dashboard insights</p>
                  <p className="mt-2 text-sm text-zinc-600">Review reports and metrics in one place.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-12 grid gap-6 md:grid-cols-3">
        {[
          {
            title: 'Fast onboarding',
            description: 'Create accounts and start submitting reports without extra setup.',
          },
          {
            title: 'Secure login',
            description: 'Firebase authentication keeps marketer and admin access separated.',
          },
          {
            title: 'Clear analytics',
            description: 'Built-in dashboards help you see activity trends at a glance.',
          },
        ].map((feature) => (
          <div key={feature.title} className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-zinc-950">{feature.title}</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-600">{feature.description}</p>
          </div>
        ))}
      </section>

      <section className="mt-16 rounded-[32px] border border-zinc-200 bg-white p-10 shadow-sm sm:p-14">
        <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:items-center lg:gap-16">
          <div>
            <p className="text-sm uppercase tracking-[0.32em] text-slate-600">Why MarkTrack?</p>
            <h2 className="mt-4 text-3xl font-semibold text-zinc-950">A website designed for marketing teams and field reporting.</h2>
            <p className="mt-4 max-w-xl text-base leading-8 text-zinc-600">
              Keep your workflow simple with a clean website experience that balances reporting, approvals, and visibility across your team.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-slate-50 p-6">
              <p className="text-sm font-semibold text-zinc-950">Submit reports</p>
              <p className="mt-2 text-sm text-zinc-600">Marketers can log activities, locations, and outcomes directly from the browser.</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-6">
              <p className="text-sm font-semibold text-zinc-950">Built-in dashboards</p>
              <p className="mt-2 text-sm text-zinc-600">Admin users get quick access to metrics, filters, and reports all in one place.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
