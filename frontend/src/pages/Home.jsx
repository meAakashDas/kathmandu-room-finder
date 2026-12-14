import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import RoomCard from "../components/rooms/RoomCard";
import { fetchRooms } from "../api/rooms";
import { saveRoom, unsaveRoom } from "../api/saved";
import { useAuth } from "../hooks/useAuth";
import { KATHMANDU_AREAS } from "../constants/roomOptions";

const FEATURED_AREAS = KATHMANDU_AREAS.slice(0, 6);

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [search, setSearch] = useState("");
  const [area, setArea] = useState("");
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    let active = true;
    fetchRooms({ limit: 3 })
      .then((data) => {
        if (active) setRooms(data.rooms || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (area) params.set("location", area);
    const suffix = params.toString() ? `?${params.toString()}` : "";
    navigate(`/rooms${suffix}`);
  }

  async function handleToggleSave(room) {
    if (!user) {
      navigate("/login", { state: { from: location } });
      return;
    }
    setSavingId(room.id);
    setError("");
    try {
      if (room.is_saved) {
        await unsaveRoom(room.id);
      } else {
        await saveRoom(room.id);
      }
      setRooms((prev) =>
        prev.map((item) =>
          item.id === room.id ? { ...item, is_saved: !item.is_saved } : item,
        ),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div>
      <section className="border-b border-[#D2D2D7] bg-[#FFFFFF] py-14 md:py-20">
        <Container>
          <p className="text-center text-[12px] font-semibold tracking-[0.5px] text-[#B64400]">
            Kathmandu Valley Student &amp; Renter Directory
          </p>
          <h1 className="mx-auto mt-4 max-w-[820px] text-center text-[44px] leading-[1.03] font-semibold tracking-[-1.2px] text-[#000000] md:text-[56px] md:leading-[1.04] md:tracking-[-1.4px] lg:text-[64px] lg:leading-[1.02] lg:tracking-[-1.7px]">
            Find a room in Kathmandu without the guesswork.
          </h1>
          <p className="mx-auto mt-5 max-w-[620px] text-center text-[17px] leading-[1.47] tracking-[-0.37px] text-[#6E6E73]">
            Browse single rooms, shared spaces, flats, and hostels across Patan,
            Baneshwor, Kirtipur, Koteshwor, and nearby neighborhoods with clear
            monthly NPR pricing.
          </p>

          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto mt-9 grid max-w-[860px] gap-3 rounded-[28px] bg-[#F5F5F7] p-5 md:grid-cols-3 md:items-end md:p-6"
          >
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="home-search"
                className="text-[14px] font-semibold text-[#1D1D1F]"
              >
                Search landmark or keyword
              </label>
              <input
                id="home-search"
                type="text"
                placeholder="e.g. Pulchowk, TU gate, furnished"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="min-h-[44px] w-full rounded-[8px] border border-[#D2D2D7] bg-[#FFFFFF] px-3 text-[17px] text-[#1D1D1F] placeholder:text-[#86868B] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0071E3]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="home-area"
                className="text-[14px] font-semibold text-[#1D1D1F]"
              >
                Neighborhood
              </label>
              <select
                id="home-area"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="min-h-[44px] w-full rounded-[8px] border border-[#D2D2D7] bg-[#FFFFFF] px-3 text-[17px] text-[#1D1D1F] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0071E3]"
              >
                <option value="">All Kathmandu Valley</option>
                {KATHMANDU_AREAS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <Button type="submit" className="w-full">
              Search rooms
            </Button>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <span className="text-[12px] font-semibold text-[#6E6E73]">
              Popular areas:
            </span>
            {FEATURED_AREAS.map((item) => (
              <Link
                key={item}
                to={`/rooms?location=${encodeURIComponent(item)}`}
                className="inline-flex min-h-[36px] items-center rounded-full border border-[#D2D2D7] bg-[#FFFFFF] px-3.5 text-[12px] text-[#1D1D1F] hover:border-[#0071E3] hover:text-[#0071E3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
              >
                {item}
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-12 md:py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[30px] leading-[1.1] font-semibold tracking-[-0.6px] text-[#000000] md:text-[36px] md:leading-[1.08] md:tracking-[-0.8px]">
                Recent listings
              </h2>
              <p className="mt-1 text-[14px] text-[#6E6E73]">
                Seeded entries are clearly labeled as fictional demo data.
              </p>
            </div>
            <Link
              to="/rooms"
              className="inline-flex min-h-[44px] items-center text-[17px] text-[#2997FF] hover:text-[#0066CC] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
            >
              View all rooms
            </Link>
          </div>

          <Alert className="mt-4">{error}</Alert>

          {loading ? (
            <p className="mt-6 text-[17px] text-[#6E6E73]">
              Loading listings...
            </p>
          ) : rooms.length === 0 ? (
            <div className="mt-6 border border-[#D2D2D7] bg-[#F5F5F7] p-6">
              <p className="text-[17px] text-[#1D1D1F]">
                No room listings are available yet.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  onToggleSave={handleToggleSave}
                  savingId={savingId}
                />
              ))}
            </div>
          )}
        </Container>
      </section>

      <section className="border-t border-[#D2D2D7] bg-[#F5F5F7] py-10 md:py-11">
        <Container className="grid gap-6 md:grid-cols-3">
          <div className="bg-[#FFFFFF] p-6">
            <h3 className="text-[19px] font-semibold tracking-[0.23px] text-[#000000]">
              1. Filter by area and rent
            </h3>
            <p className="mt-2 text-[14px] leading-[1.4] text-[#6E6E73]">
              Narrow down rooms across 14 Kathmandu Valley areas by monthly NPR
              budget, room type, availability, and amenities.
            </p>
          </div>
          <div className="bg-[#FFFFFF] p-6">
            <h3 className="text-[19px] font-semibold tracking-[0.23px] text-[#000000]">
              2. Save and contact listers
            </h3>
            <p className="mt-2 text-[14px] leading-[1.4] text-[#6E6E73]">
              Create a free renter account to bookmark rooms, unlock lister phone
              numbers, and send structured viewing inquiries.
            </p>
          </div>
          <div className="bg-[#FFFFFF] p-6">
            <h3 className="text-[19px] font-semibold tracking-[0.23px] text-[#000000]">
              3. Have a room to rent?
            </h3>
            <p className="mt-2 text-[14px] leading-[1.4] text-[#6E6E73]">
              Post your room or flat, update availability anytime, and review
              inquiries from interested renters.
            </p>
            <div className="mt-4">
              {user?.role === "owner" ? (
                <Button as={Link} to="/my-listings" className="text-[14px]">
                  Go to My Listings
                </Button>
              ) : user?.role === "renter" ? (
                <Button as={Link} to="/rooms" variant="outline" className="text-[14px]">
                  Browse Rooms
                </Button>
              ) : (
                <Button as={Link} to="/register?role=owner" className="text-[14px]">
                  List a room
                </Button>
              )}
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
