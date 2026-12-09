import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Container from "../components/layout/Container";

export default function ProtectedRoute() {
  const { user, loading, sessionExpired } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Container className="py-12">
        <p className="text-[17px] text-[#6E6E73]">Loading account...</p>
      </Container>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location, sessionExpired }}
      />
    );
  }

  return <Outlet />;
}
