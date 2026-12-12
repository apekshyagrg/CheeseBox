import Container from "../components/layout/Container";

const sections = [
  {
    title: "1. Using CheeseBox",
    body: "CheeseBox is a virtual photobooth made as a student project. By creating an account you agree to use it respectfully and to follow these terms.",
  },
  {
    title: "2. Your account",
    body: "You are responsible for keeping your password private. Please give a real email address and choose a username that is not offensive. We may block accounts that break these terms.",
  },
  {
    title: "3. Your photos",
    body: "Photos and strips you create belong to you. They stay private unless you choose to share them. Do not upload photos of other people without their permission.",
  },
  {
    title: "4. Community behaviour",
    body: "When sharing strips, comments or event booths, be kind. Hateful, harmful or unlawful content is not allowed and can be reported and removed.",
  },
  {
    title: "5. Privacy",
    body: "We store only the details you give us: your username, email and a hashed password. We never sell your information and we never store your password in plain text.",
  },
  {
    title: "6. Changes",
    body: "These terms may change as the project grows. We will update this page when they do.",
  },
];

export default function TermsAndConditions() {
  return (
    <Container className="max-w-3xl py-12">
      <h1 className="text-3xl font-extrabold text-brand-900">
        Terms and Conditions
      </h1>
      <p className="mt-2 text-sm text-slate-500">CheeseBox, a virtual photobooth</p>
      <div className="mt-8 space-y-6">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-lg font-bold text-slate-900">{section.title}</h2>
            <p className="mt-1 leading-7 text-slate-700">{section.body}</p>
          </section>
        ))}
      </div>
    </Container>
  );
}
