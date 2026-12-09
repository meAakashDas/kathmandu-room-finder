import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Container from "../components/layout/Container";

export default function GuestRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Container className="py-12">
        <p className="text-[17px] text-[#6E6E73]">Loading...</p>
      </Container>
    );
  }

  if (user) {
    const from = location.state?.from;
    const defaultPath = user.role === "owner" ? "/my-listings" : "/rooms";
    const destination = from
      ? `${from.pathname}${from.search || ""}`
      : defaultPath;
    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
}
