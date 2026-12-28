import Link from "next/link";

interface FeatureCardItem {
  number: string;
  title: string;
  description: string;
  label: string;
  href?: string;
}

const features: FeatureCardItem[] = [
  {
    number: "01",
    title: "Cycle Calendar",
    description:
      "Explore your cycle calendar and keep track of important dates.",
    label: "OPEN CALENDAR",
    href: "/femtech/calendar",
  },
  {
    number: "02",
    title: "Symptom Journal",
    description:
      "Record daily experiences and keep your personal health notes.",
    label: "LOG TODAY",
    href: "/femtech/symptoms",
  },
  {
    number: "03",
    title: "Hormone Awareness",
    description:
      "Understand hormones, cycle changes and common health topics.",
    label: "EXPLORE",
    href: "/femtech/hormones",
  },
  {
    number: "04",
    title: "Monthly Insights",
    description:
      "Review your recorded information through simple monthly summaries.",
    label: "VIEW INSIGHTS",
    href: "/femtech/insights",
  },
];

export default function FemtechPage() {
  return (
    <div className="min-h-screen bg-cream px-5 py-10 md:px-12">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <section className="mb-12">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-berry">
            WELLHER / FEMTECH
          </p>

          <h1 className="font-display text-4xl font-semibold text-ink md:text-6xl">
            Your body. <span className="text-berry">Your understanding.</span>
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-7 text-gray-600">
            Welcome to CyclHer, your personal space to understand,
            record and learn about menstrual and hormonal health.
          </p>
        </section>

        {/* Welcome Card */}
        <section className="mb-10 grid gap-6 md:grid-cols-3">

          <div className="rounded-3xl bg-berry p-8 text-white md:col-span-2">
            <p className="text-sm font-medium uppercase tracking-widest text-white/80">
              YOUR FEMTECH SPACE
            </p>

            <h2 className="mt-5 font-display text-3xl font-semibold md:text-4xl">
              Understand your health, one day at a time.
            </h2>

            <p className="mt-4 max-w-lg leading-7 text-white/85">
              Build awareness, maintain personal records and
              discover reliable educational information.
            </p>

            <a
              href="#discover"
              className="mt-8 inline-block rounded-full bg-white px-6 py-3 text-sm font-semibold text-berry transition-transform duration-200 hover:-translate-y-0.5"
            >
              EXPLORE CYCLHER →
            </a>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-berry-border bg-white p-8">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-berry">
                A LITTLE REMINDER
              </p>

              <h3 className="mt-5 font-display text-2xl font-semibold text-ink">
                Knowledge creates confidence.
              </h3>
            </div>

            <p className="mt-6 text-sm leading-6 text-gray-500">
              Every person&apos;s health experience is different.
              Learn at your own pace.
            </p>
          </div>

        </section>

        {/* Features */}
        <section id="discover">
          <div className="mb-7">
            <p className="text-sm font-semibold uppercase tracking-widest text-berry">
              DISCOVER
            </p>

            <h2 className="mt-2 font-display text-3xl font-semibold text-ink">
              Explore your space
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">

            {features.map((feature) => {
              const cardContent = (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-berry">
                      {feature.number}
                    </span>

                    <span className="text-2xl text-berry transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      ↗
                    </span>
                  </div>

                  <h3 className="mt-7 font-display text-2xl font-semibold text-ink">
                    {feature.title}
                  </h3>

                  <p className="mt-3 min-h-14 text-sm leading-6 text-gray-500">
                    {feature.description}
                  </p>

                  <div className="mt-7 border-t border-berry-border pt-5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-berry">
                      {feature.label} →
                    </span>
                  </div>
                </>
              );

              if (feature.href) {
                return (
                  <Link
                    key={feature.number}
                    href={feature.href}
                    className="group block rounded-3xl border border-berry-border bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-berry hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-berry"
                  >
                    {cardContent}
                  </Link>
                );
              }

              return (
                <div
                  key={feature.number}
                  className="group rounded-3xl border border-berry-border bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  {cardContent}
                </div>
              );
            })}

          </div>
        </section>

        {/* Footer Note */}
        <section className="mt-12 rounded-2xl bg-berry-soft p-6">
          <p className="text-sm leading-6 text-ink">
            <strong>Remember:</strong> CyclHer is an educational
            and personal tracking space. It does not replace
            professional medical advice or diagnosis.
          </p>
        </section>

      </div>
    </div>
  );
}