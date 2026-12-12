import Container from "../layout/Container";
import FeatureCard from "./FeatureCard";

const features = [
  {
    title: "Photo strips",
    description: "Take 3 or 4 shots in a row and get a classic photobooth strip.",
  },
  {
    title: "Frames and stickers",
    description: "Decorate every strip with frames and stickers before saving.",
  },
  {
    title: "Albums",
    description: "Keep your favourite strips organised and share them with a link.",
  },
  {
    title: "Event booths",
    description: "Host a booth for a party and let guests join with a code.",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-16 py-16 sm:py-20">
      <Container>
        <h2 className="text-center text-3xl font-bold text-slate-900 sm:text-4xl">
          Everything a photobooth needs
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
          Built to work well on a phone first, with nothing to download.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <FeatureCard
              key={feature.title}
              number={index + 1}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
