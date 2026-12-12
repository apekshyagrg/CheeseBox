import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function Hero() {
  return (
    <section id="top" className="bg-linear-to-b from-brand-50 to-white">
      <Container className="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2">
        <div className="text-center lg:text-left">
          <p className="inline-block rounded-full bg-brand-100 px-3 py-1 text-sm font-semibold text-brand-700">
            Virtual Photobooth
          </p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Snap it. Strip it. Share it.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600 lg:mx-0">
            Take photo strips right from your browser, add fun frames and
            stickers, save them to albums and share them with friends. No app to
            install.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Button as={Link} to="/register" className="sm:min-w-44">
              Get started
            </Button>
            <Button as="a" href="#features" variant="outline">
              See features
            </Button>
          </div>
        </div>

        <div className="mx-auto w-full max-w-sm">
          <img
            src="/booth.png"
            alt="A photobooth printing a strip of four photos"
            className="w-full rounded-3xl shadow-lg ring-1 ring-brand-100"
          />
        </div>
      </Container>
    </section>
  );
}
