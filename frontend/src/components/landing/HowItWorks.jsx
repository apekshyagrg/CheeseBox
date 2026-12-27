import Container from "../layout/Container";

const steps = [
  { src: "/gallery/snap_it.webp", alt: "Step 1, snap it: two friends posing inside the photo booth" },
  { src: "/gallery/strip_it.webp", alt: "Step 2, strip it: two friends collecting their printed photo strip" },
  { src: "/gallery/post_it.webp", alt: "Step 3, post it: two friends sharing their strip online and on a pinboard" },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-brand-50/60 py-16 sm:py-20">
      <Container>
        <h2 className="text-center text-3xl font-bold text-brand-900 sm:text-4xl">How it works</h2>
        <div className="mx-auto mt-10 grid max-w-sm gap-6 md:max-w-none md:grid-cols-3">
          {steps.map((step) => (
            <img
              key={step.src}
              src={step.src}
              alt={step.alt}
              width="864"
              height="1152"
              loading="lazy"
              className="h-auto w-full rounded-2xl border border-brand-900"
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
