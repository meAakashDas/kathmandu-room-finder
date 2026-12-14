import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import RoomForm from "../components/rooms/RoomForm";
import {
  createRoom,
  deleteRoom,
  fetchMyRooms,
  fetchRoomOptions,
  updateRoom,
  updateRoomAvailability,
} from "../api/rooms";
import { fetchReceivedInquiries } from "../api/inquiries";
import { useAuth } from "../hooks/useAuth";
import { formatDate, formatNpr } from "../utils/formatters";
import {
  AMENITY_OPTIONS,
  AVAILABILITY_OPTIONS,
  KATHMANDU_AREAS,
  ROOM_TYPES,
} from "../constants/roomOptions";

export default function MyListings() {
  const { user } = useAuth();
  const isOwner = user?.role === "owner";

  const [options, setOptions] = useState({
    areas: KATHMANDU_AREAS,
    roomTypes: ROOM_TYPES,
    availabilityOptions: AVAILABILITY_OPTIONS,
    amenities: AMENITY_OPTIONS,
  });
  const [rooms, setRooms] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loadedOwnerId, setLoadedOwnerId] = useState(null);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [busyRoomId, setBusyRoomId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    fetchRoomOptions()
      .then((data) => {
        if (data?.areas) setOptions(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isOwner || !user?.id) return;
    let active = true;
    Promise.all([fetchMyRooms(), fetchReceivedInquiries()])
      .then(([roomsData, inquiryData]) => {
        if (!active) return;
        setRooms(roomsData.rooms || []);
        setInquiries(inquiryData.inquiries || []);
        setError("");
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoadedOwnerId(user.id);
      });
    return () => {
      active = false;
    };
  }, [isOwner, user?.id]);

  const loading = isOwner && loadedOwnerId !== user?.id;

  if (!isOwner) {
    return (
      <Container className="py-12">
        <div className="border border-[#D2D2D7] bg-[#F5F5F7] p-8">
          <h1 className="text-[28px] font-semibold text-[#000000]">
            Owner account required
          </h1>
          <p className="mt-2 max-w-[560px] text-[17px] text-[#6E6E73]">
            Your account is registered as a renter. Only listing owner accounts
            can publish and manage room listings.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button as={Link} to="/rooms">
              Browse rooms
            </Button>
            <Button as={Link} to="/saved" variant="outline">
              Go to Saved rooms
            </Button>
          </div>
        </div>
      </Container>
    );
  }

  async function handleCreateSubmit(payload) {
    setFormError("");
    setSuccessMessage("");
    setSubmitting(true);
    try {
      const data = await createRoom(payload);
      setRooms((prev) => [{ ...data.room, inquiry_count: 0 }, ...prev]);
      setShowCreateForm(false);
      setSuccessMessage("Listing published.");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEditSubmit(payload) {
    setFormError("");
    setSuccessMessage("");
    setSubmitting(true);
    try {
      const data = await updateRoom(editingRoom.id, payload);
      setRooms((prev) =>
        prev.map((item) =>
          item.id === editingRoom.id
            ? { ...data.room, inquiry_count: item.inquiry_count }
            : item,
        ),
      );
      setEditingRoom(null);
      setSuccessMessage("Listing updated.");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleAvailability(room) {
    const nextAvailability =
      room.availability === "Available" ? "Occupied" : "Available";
    setBusyRoomId(room.id);
    setError("");
    setSuccessMessage("");
    try {
      const data = await updateRoomAvailability(room.id, {
        availability: nextAvailability,
      });
      setRooms((prev) =>
        prev.map((item) =>
          item.id === room.id
            ? { ...data.room, inquiry_count: item.inquiry_count }
            : item,
        ),
      );
      setSuccessMessage(
        `"${room.title}" marked as ${nextAvailability}.`,
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyRoomId(null);
    }
  }

  async function handleDelete(room) {
    setBusyRoomId(room.id);
    setError("");
    setSuccessMessage("");
    try {
      await deleteRoom(room.id);
      setRooms((prev) => prev.filter((item) => item.id !== room.id));
      setInquiries((prev) => prev.filter((inq) => inq.room_id !== room.id));
      setConfirmDeleteId(null);
      if (editingRoom?.id === room.id) {
        setEditingRoom(null);
      }
      setSuccessMessage(`Deleted "${room.title}".`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyRoomId(null);
    }
  }

  return (
    <Container className="py-10 md:py-11">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D2D2D7] pb-6">
        <div>
          <h1 className="text-[32px] leading-[1.13] font-semibold tracking-[0.13px] text-[#000000] md:text-[40px]">
            My listings
          </h1>
          <p className="mt-2 text-[17px] tracking-[-0.37px] text-[#6E6E73]">
            Create, edit, update availability, and review inquiries for your
            rooms.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => {
            setEditingRoom(null);
            setFormError("");
            setShowCreateForm((prev) => !prev);
          }}
        >
          {showCreateForm ? "Close form" : "Add new listing"}
        </Button>
      </div>

      <Alert type="success" className="mt-6">
        {successMessage}
      </Alert>
      <Alert className="mt-6">{error}</Alert>

      {showCreateForm && (
        <div className="mt-6 border border-[#D2D2D7] bg-[#F5F5F7] p-6">
          <h2 className="mb-4 text-[24px] font-semibold text-[#000000]">
            Publish a new room
          </h2>
          <RoomForm
            key="create-room"
            defaultContactName={user.name}
            options={options}
            onSubmit={handleCreateSubmit}
            onCancel={() => {
              setShowCreateForm(false);
              setFormError("");
            }}
            submitting={submitting}
            serverError={formError}
          />
        </div>
      )}

      {editingRoom && (
        <div className="mt-6 border border-[#D2D2D7] bg-[#F5F5F7] p-6">
          <h2 className="mb-4 text-[24px] font-semibold text-[#000000]">
            Edit listing: {editingRoom.title}
          </h2>
          <RoomForm
            key={`edit-${editingRoom.id}`}
            initialRoom={editingRoom}
            defaultContactName={user.name}
            options={options}
            onSubmit={handleEditSubmit}
            onCancel={() => {
              setEditingRoom(null);
              setFormError("");
            }}
            submitting={submitting}
            serverError={formError}
          />
        </div>
      )}

      <section className="mt-8">
        <h2 className="text-[24px] font-semibold text-[#000000]">
          Your posted rooms ({rooms.length})
        </h2>

        {loading ? (
          <p className="mt-4 text-[17px] text-[#6E6E73]">
            Loading your listings...
          </p>
        ) : rooms.length === 0 ? (
          <div className="mt-4 border border-[#D2D2D7] bg-[#F5F5F7] p-8 text-center">
            <p className="text-[17px] text-[#1D1D1F]">
              You have not posted any rooms yet.
            </p>
            <div className="mt-4 flex justify-center">
              <Button
                type="button"
                onClick={() => {
                  setEditingRoom(null);
                  setShowCreateForm(true);
                }}
              >
                Create your first listing
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-4">
            {rooms.map((room) => {
              const isBusy = busyRoomId === room.id;
              return (
                <div
                  key={room.id}
                  className="border border-[#D2D2D7] bg-[#FFFFFF] p-5"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#6E6E73]">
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
                        <span>&middot;</span>
                        <span>
                          {room.inquiry_count || 0} inquir
                          {room.inquiry_count === 1 ? "y" : "ies"}
                        </span>
                      </div>
                      <h3 className="mt-1 text-[19px] font-semibold text-[#000000]">
                        <Link
                          to={`/rooms/${room.id}`}
                          className="hover:text-[#0071E3]"
                        >
                          {room.title}
                        </Link>
                      </h3>
                      <p className="mt-1 text-[14px] text-[#1D1D1F]">
                        {formatNpr(room.rent_npr)} / month &middot;{" "}
                        {room.location}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={isBusy}
                        onClick={() => handleToggleAvailability(room)}
                      >
                        {room.availability === "Available"
                          ? "Mark Occupied"
                          : "Mark Available"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="text-[14px]"
                        disabled={isBusy}
                        onClick={() => {
                          setShowCreateForm(false);
                          setFormError("");
                          setEditingRoom(room);
                        }}
                      >
                        Edit
                      </Button>
                      {confirmDeleteId === room.id ? (
                        <>
                          <Button
                            type="button"
                            variant="dark"
                            className="text-[14px]"
                            disabled={isBusy}
                            onClick={() => handleDelete(room)}
                          >
                            {isBusy ? "Deleting..." : "Confirm delete"}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(room.id)}
                          className="text-[#B64400]"
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-12 border-t border-[#D2D2D7] pt-8">
        <h2 className="text-[24px] font-semibold text-[#000000]">
          Received inquiries ({inquiries.length})
        </h2>

        {inquiries.length === 0 ? (
          <p className="mt-2 text-[14px] text-[#6E6E73]">
            No inquiries received yet.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {inquiries.map((item) => (
              <div
                key={item.id}
                className="border border-[#D2D2D7] bg-[#F5F5F7] p-5"
              >
                <p className="text-[12px] font-semibold text-[#6E6E73]">
                  For:{" "}
                  <Link
                    to={`/rooms/${item.room_id}`}
                    className="text-[#0066CC] hover:underline"
                  >
                    {item.room_title}
                  </Link>
                </p>
                <p className="mt-2 text-[17px] font-semibold text-[#000000]">
                  {item.sender_name}
                </p>
                <p className="text-[14px] text-[#1D1D1F]">
                  Phone: {item.sender_phone}
                </p>
                <p className="mt-3 text-[14px] leading-[1.4] text-[#1D1D1F]">
                  {item.message}
                </p>
                <p className="mt-3 text-[12px] text-[#6E6E73]">
                  Received {formatDate(item.created_at)}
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
