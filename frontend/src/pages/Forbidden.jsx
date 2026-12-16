import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import { homePathFor } from "../utils/roles";

export default function Forbidden() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar />
      <main className="flex-1">
        <Container className="py-24 text-center">
          <p className="text-6xl font-extrabold text-brand-600">403</p>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Access denied</h1>
          <p className="mt-2 text-slate-600">
            Your account does not have permission to open this page.
          </p>
          <div className="mt-8 flex justify-center">
            <Button as={Link} to={homePathFor(user?.role)}>
              Back to my dashboard
            </Button>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
