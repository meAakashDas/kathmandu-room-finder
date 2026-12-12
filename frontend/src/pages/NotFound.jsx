import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";

export default function NotFound() {
  return (
    <Container className="py-20 text-center">
      <p className="text-[56px] font-semibold tracking-[-0.28px] text-[#0071E3]">
        404
      </p>
      <h1 className="mt-3 text-[28px] font-semibold text-[#000000]">
        Page not found
      </h1>
      <p className="mt-2 text-[17px] text-[#6E6E73]">
        The page you requested does not exist.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Button as={Link} to="/">
          Back to home
        </Button>
        <Button as={Link} to="/rooms" variant="outline">
          Browse rooms
        </Button>
      </div>
    </Container>
  );
}
