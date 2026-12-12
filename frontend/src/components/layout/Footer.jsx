import { Link } from "react-router-dom";
import Container from "./Container";

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-slate-200 bg-slate-50 py-6">
      <Container className="flex flex-col items-center gap-2 text-center text-sm text-slate-600 sm:flex-row sm:justify-between sm:text-left">
        <p>CheeseBox, a virtual photobooth</p>
        <div className="flex items-center gap-4">
          <Link to="/terms" className="hover:text-brand-700">
            Terms and Conditions
          </Link>
          <p>&copy; {year} All rights reserved</p>
        </div>
      </Container>
    </footer>
  );
}
