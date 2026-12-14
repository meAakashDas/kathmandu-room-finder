import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import Container from "./Container";
import Button from "../ui/Button";
import { useAuth } from "../../hooks/useAuth";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function closeMenu() {
    setOpen(false);
  }

  async function handleLogout() {
    await logout();
    closeMenu();
    navigate("/");
  }

  function navLinkClass({ isActive }) {
    return `inline-flex min-h-[44px] items-center text-[14px] tracking-[-0.22px] transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] ${
      isActive ? "font-semibold text-[#000000]" : "text-[#1D1D1F] hover:text-[#0071E3]"
    }`;
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#D2D2D7] bg-[#FFFFFF]">
      <Container className="flex min-h-[44px] items-center justify-between gap-4">
        <Link
          to="/"
          onClick={closeMenu}
          className="inline-flex min-h-[44px] items-center gap-2 font-semibold tracking-[-0.4px] text-[#000000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
        >
          <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-full bg-[#0071E3] text-[13px] font-semibold text-white">R</span>
          Kathmandu Room Finder
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-6 md:flex">
          <NavLink to="/rooms" className={navLinkClass}>
            Browse Rooms
          </NavLink>
          {user && (
            <NavLink to="/saved" className={navLinkClass}>
              Saved
            </NavLink>
          )}
          {user?.role === "owner" && (
            <NavLink to="/my-listings" className={navLinkClass}>
              My Listings
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-[12px] text-[#6E6E73]">
                {user.name} ({user.role})
              </span>
              <Button variant="secondary" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex min-h-[44px] items-center px-2 text-[14px] text-[#2997FF] hover:text-[#0066CC] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
              >
                Log in
              </Link>
              <Button
                as={Link}
                to="/register"
                className="min-h-[36px] px-4 text-[14px]"
              >
                Register
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex min-h-[44px] items-center px-3 text-[14px] font-semibold text-[#1D1D1F] hover:bg-[#F5F5F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <div className="border-t border-[#D2D2D7] bg-[#FFFFFF] md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            <Link
              to="/rooms"
              onClick={closeMenu}
              className="flex min-h-[44px] items-center text-[17px] text-[#1D1D1F]"
            >
              Browse Rooms
            </Link>
            {user && (
              <Link
                to="/saved"
                onClick={closeMenu}
                className="flex min-h-[44px] items-center text-[17px] text-[#1D1D1F]"
              >
                Saved Rooms
              </Link>
            )}
            {user?.role === "owner" && (
              <Link
                to="/my-listings"
                onClick={closeMenu}
                className="flex min-h-[44px] items-center text-[17px] text-[#1D1D1F]"
              >
                My Listings
              </Link>
            )}

            <div className="mt-2 flex flex-col gap-2 border-t border-[#D2D2D7] pt-3">
              {user ? (
                <>
                  <p className="text-[12px] text-[#6E6E73]">
                    Signed in as {user.name} ({user.role})
                  </p>
                  <Button variant="secondary" onClick={handleLogout}>
                    Log out
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    as={Link}
                    to="/login"
                    variant="outline"
                    onClick={closeMenu}
                  >
                    Log in
                  </Button>
                  <Button as={Link} to="/register" onClick={closeMenu}>
                    Register
                  </Button>
                </>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
