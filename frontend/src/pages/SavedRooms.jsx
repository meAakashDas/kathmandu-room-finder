import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import RoomCard from "../components/rooms/RoomCard";
import { fetchSavedRooms, unsaveRoom } from "../api/saved";
import { fetchSentInquiries } from "../api/inquiries";
import { formatDate, formatNpr } from "../utils/formatters";

export default function SavedRooms() {
  const [rooms, setRooms] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchSavedRooms(), fetchSentInquiries()])
      .then(([savedData, inquiryData]) => {
        if (!active) return;
        setRooms(savedData.rooms || []);
        setInquiries(inquiryData.inquiries || []);
        setError("");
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
  }, []);

  async function handleRemoveSaved(room) {
    setSavingId(room.id);
    setError("");
    try {
      await unsaveRoom(room.id);
      setRooms((prev) => prev.filter((item) => item.id !== room.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  return (
    <Container className="py-10 md:py-11">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D2D2D7] pb-6">
        <div>
          <h1 className="text-[32px] leading-[1.13] font-semibold tracking-[0.13px] text-[#000000] md:text-[40px]">
            Saved rooms
          </h1>
          <p className="mt-2 text-[17px] tracking-[-0.37px] text-[#6E6E73]">
            Your bookmarked Kathmandu listings and sent inquiries.
          </p>
        </div>
        <Button as={Link} to="/rooms" variant="outline" className="text-[14px]">
          Browse more rooms
        </Button>
      </div>

      <Alert className="mt-6">{error}</Alert>

      {loading ? (
        <p className="py-12 text-[17px] text-[#6E6E73]">
          Loading saved rooms...
        </p>
      ) : rooms.length === 0 ? (
        <div className="mt-8 border border-[#D2D2D7] bg-[#F5F5F7] p-8 text-center">
          <h2 className="text-[24px] font-semibold text-[#000000]">
            No saved rooms yet
          </h2>
          <p className="mt-2 text-[14px] text-[#6E6E73]">
            Save listings while browsing to compare monthly rent, areas, and
            contact details here.
          </p>
          <div className="mt-5 flex justify-center">
            <Button as={Link} to="/rooms">
              Explore rooms
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              onToggleSave={handleRemoveSaved}
              savingId={savingId}
            />
          ))}
        </div>
      )}

      <section className="mt-12 border-t border-[#D2D2D7] pt-8">
        <h2 className="text-[24px] font-semibold text-[#000000]">
          Sent inquiries ({inquiries.length})
        </h2>
        {inquiries.length === 0 ? (
          <p className="mt-2 text-[14px] text-[#6E6E73]">
            You have not sent any inquiries yet.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {inquiries.map((item) => (
              <div
                key={item.id}
                className="border border-[#D2D2D7] bg-[#F5F5F7] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      to={`/rooms/${item.room_id}`}
                      className="text-[17px] font-semibold text-[#000000] hover:text-[#0071E3]"
                    >
                      {item.room_title}
                    </Link>
                    <p className="text-[12px] text-[#6E6E73]">
                      {item.room_location} &middot; {formatNpr(item.room_rent_npr)}
                      /mo
                    </p>
                  </div>
                  {item.room_is_sample && (
                    <span className="text-[12px] font-semibold text-[#B64400]">
                      Demo
                    </span>
                  )}
                </div>
                <p className="mt-3 text-[14px] leading-[1.4] text-[#1D1D1F]">
                  {item.message}
                </p>
                <p className="mt-3 text-[12px] text-[#6E6E73]">
                  Sent {formatDate(item.created_at)}
                  {item.move_in_date
                    ? ` · Move-in: ${formatDate(item.move_in_date)}`
                    : ""}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </Container>
  );
}
