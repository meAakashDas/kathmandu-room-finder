import { Link } from "react-router-dom";
import Container from "./Container";

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="border-t border-[#D2D2D7] bg-[#F5F5F7] py-8 text-[12px] leading-[1.6] text-black/56">
      <Container className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold text-[#1D1D1F]">Kathmandu Room Finder</p>
          <p>
            Student campus project for browsing rooms across Kathmandu Valley. Demo
            listings are fictional sample data.
          </p>
        </div>
        <div className="flex items-center gap-5">
          <Link
            to="/rooms"
            className="text-[#2997FF] hover:text-[#0066CC] hover:underline"
          >
            Browse Rooms
          </Link>
          <Link
            to="/register?role=owner"
            className="text-[#2997FF] hover:text-[#0066CC] hover:underline"
          >
            List a Room
          </Link>
          <span>&copy; {year}</span>
        </div>
      </Container>
    </footer>
  );
}
