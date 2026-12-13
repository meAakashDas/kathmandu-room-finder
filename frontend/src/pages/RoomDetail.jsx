import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import RoomImage from "../components/rooms/RoomImage";
import RoomInquiryPanel from "../components/rooms/RoomInquiryPanel";
import { fetchRoomById } from "../api/rooms";
import { saveRoom, unsaveRoom } from "../api/saved";
import { useAuth } from "../hooks/useAuth";
import { formatDate, formatNpr } from "../utils/formatters";

export default function RoomDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const requestKey = `${id}:${user?.id || "guest"}`;
  const [loadedKey, setLoadedKey] = useState("");
  const [room, setRoom] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetchRoomById(id)
      .then((data) => {
        if (!active) return;
        setRoom(data.room);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setRoom(null);
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [id, requestKey]);

  const loading = loadedKey !== requestKey;

  async function handleToggleSave() {
    if (!user) {
      navigate("/login", { state: { from: location } });
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (room.is_saved) {
        await unsaveRoom(room.id);
      } else {
        await saveRoom(room.id);
      }
      setRoom((prev) => ({ ...prev, is_saved: !prev.is_saved }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Container className="py-12">
        <p className="text-[17px] text-[#6E6E73]">Loading room details...</p>
      </Container>
    );
  }

  if (error || !room) {
    return (
      <Container className="py-12">
        <Alert>{error || "Room listing not found"}</Alert>
        <div className="mt-6">
          <Button as={Link} to="/rooms" variant="secondary">
            Back to rooms
          </Button>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-10 md:py-11">
      <div className="mb-6">
        <Link
          to="/rooms"
          className="inline-flex min-h-[44px] items-center text-[14px] text-[#2997FF] hover:text-[#0066CC] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
        >
          &larr; Back to all rooms
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="border border-[#D2D2D7] bg-[#FFFFFF]">
            <RoomImage
              imageUrl={room.image_url}
              title={room.title}
              roomType={room.room_type}
              location={room.location}
              className="h-64 sm:h-80"
            />

            <div className="p-6">
              {room.is_sample && (
                <p className="mb-3 text-[12px] font-semibold tracking-[-0.12px] text-[#B64400]">
                  {room.demo_label || "Demo listing — sample data only"}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 text-[14px] text-[#6E6E73]">
                  <span>{room.room_type}</span>
                  <span>&middot;</span>
                  <span
                    className={
                      room.availability === "Available"
                        ? "font-semibold text-[#0066CC]"
                        : "font-semibold text-[#6E6E73]"
                    }
                  >
                    {room.availability}
                  </span>
                </div>

                <Button
                  type="button"
                  variant={room.is_saved ? "secondary" : "outline"}
                  onClick={handleToggleSave}
                  disabled={saving}
                  aria-pressed={Boolean(room.is_saved)}
                  className="text-[14px]"
                >
                  {saving
                    ? "Updating..."
                    : room.is_saved
                      ? "Saved to list"
                      : "Save room"}
                </Button>
              </div>

              <h1 className="mt-3 text-[28px] leading-[1.14] font-semibold tracking-[0.2px] text-[#000000] md:text-[32px]">
                {room.title}
              </h1>

              <p className="mt-3 text-[24px] font-semibold text-[#1D1D1F]">
                {formatNpr(room.rent_npr)}{" "}
                <span className="text-[17px] font-normal text-[#6E6E73]">
                  / month
                </span>
              </p>

              <dl className="mt-6 grid gap-4 border-y border-[#D2D2D7] py-4 sm:grid-cols-2">
                <div>
                  <dt className="text-[12px] font-semibold text-[#6E6E73]">
                    Area
                  </dt>
                  <dd className="mt-1 text-[17px] text-[#1D1D1F]">
                    {room.location}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] font-semibold text-[#6E6E73]">
                    Landmark
                  </dt>
                  <dd className="mt-1 text-[17px] text-[#1D1D1F]">
                    {room.landmark || "Not specified"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] font-semibold text-[#6E6E73]">
                    Available from
                  </dt>
                  <dd className="mt-1 text-[17px] text-[#1D1D1F]">
                    {formatDate(room.available_from)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] font-semibold text-[#6E6E73]">
                    Listed by
                  </dt>
                  <dd className="mt-1 text-[17px] text-[#1D1D1F]">
                    {room.owner_name}
                  </dd>
                </div>
              </dl>

              <div className="mt-6">
                <h2 className="text-[19px] font-semibold text-[#000000]">
                  Description
                </h2>
                <p className="mt-2 whitespace-pre-line text-[17px] leading-[1.47] tracking-[-0.37px] text-[#1D1D1F]">
                  {room.description}
                </p>
              </div>

              <div className="mt-6 border-t border-[#D2D2D7] pt-6">
                <h2 className="text-[19px] font-semibold text-[#000000]">
                  Amenities
                </h2>
                {Array.isArray(room.amenities) && room.amenities.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {room.amenities.map((item) => (
                      <span
                        key={item}
                        className="border border-[#D2D2D7] bg-[#F5F5F7] px-3 py-1.5 text-[14px] text-[#1D1D1F]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-[14px] text-[#6E6E73]">
                    No amenities listed.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-1">
          <RoomInquiryPanel
            key={room.id}
            room={room}
            user={user}
            location={location}
          />
        </aside>
      </div>
    </Container>
  );
}
