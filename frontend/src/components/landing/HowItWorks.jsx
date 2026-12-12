import Container from "../layout/Container";

const steps = [
  {
    number: "01",
    icon: "👤",
    title: "Create your account",
    description: "Sign up in under a minute with a username and email.",
  },
  {
    number: "02",
    icon: "📸",
    title: "Strike a pose",
    description: "Open the booth, pick a frame and take your photo strip.",
  },
  {
    number: "03",
    icon: "🎉",
    title: "Save and share",
    description: "Add stickers, save to an album and share with friends.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 bg-brand-50/60 py-16 sm:py-20"
    >
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-brand-100 px-4 py-2 text-sm font-semibold text-brand-700">
            Simple process
          </span>
          <h2 className="mt-5 text-3xl font-bold text-slate-900 sm:text-4xl">
            How it works
          </h2>
          <p className="mt-3 text-slate-600">
            Get your first photo strip in three simple steps.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.number}
              className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-2xl">
                  {step.icon}
                </span>
                <span className="text-3xl font-bold text-brand-100">
                  {step.number}
                </span>
              </div>
              <h3 className="mt-6 text-xl font-semibold text-slate-900">
                {step.title}
              </h3>
              <p className="mt-3 leading-7 text-slate-600">{step.description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
