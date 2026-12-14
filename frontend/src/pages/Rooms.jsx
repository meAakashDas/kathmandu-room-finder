import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import RoomCard from "../components/rooms/RoomCard";
import RoomFilters from "../components/rooms/RoomFilters";
import { fetchRoomOptions, fetchRooms } from "../api/rooms";
import { saveRoom, unsaveRoom } from "../api/saved";
import { useAuth } from "../hooks/useAuth";
import {
  AMENITY_OPTIONS,
  AVAILABILITY_OPTIONS,
  KATHMANDU_AREAS,
  ROOM_TYPES,
} from "../constants/roomOptions";

function readFiltersFromParams(searchParams) {
  const amenitiesRaw = searchParams.get("amenities") || "";
  return {
    search: searchParams.get("search") || "",
    location: searchParams.get("location") || "",
    roomType: searchParams.get("roomType") || "",
    minRent: searchParams.get("minRent") || "",
    maxRent: searchParams.get("maxRent") || "",
    availability: searchParams.get("availability") || "all",
    availableBefore: searchParams.get("availableBefore") || "",
    amenities: amenitiesRaw
      ? amenitiesRaw
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : [],
  };
}

function countActiveFilters(filters) {
  let count = 0;
  if (filters.search.trim()) count += 1;
  if (filters.location) count += 1;
  if (filters.roomType) count += 1;
  if (filters.minRent) count += 1;
  if (filters.maxRent) count += 1;
  if (filters.availability && filters.availability !== "all") count += 1;
  if (filters.availableBefore) count += 1;
  count += filters.amenities.length;
  return count;
}

export default function Rooms() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [options, setOptions] = useState({
    areas: KATHMANDU_AREAS,
    roomTypes: ROOM_TYPES,
    availabilityOptions: AVAILABILITY_OPTIONS,
    amenities: AMENITY_OPTIONS,
  });

  const paramsKey = searchParams.toString();
  const appliedFilters = useMemo(
    () => readFiltersFromParams(searchParams),
    [searchParams],
  );
  const currentPage = Math.max(1, Number(searchParams.get("page")) || 1);

  const [draftState, setDraftState] = useState({
    key: paramsKey,
    values: appliedFilters,
  });
  const draftFilters =
    draftState.key === paramsKey ? draftState.values : appliedFilters;

  const queryKey = `${paramsKey}:${user?.id || "guest"}`;
  const [loadedKey, setLoadedKey] = useState("");
  const [rooms, setRooms] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
  });
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    fetchRoomOptions()
      .then((data) => {
        if (data?.areas) setOptions(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    fetchRooms({
      search: appliedFilters.search.trim(),
      location: appliedFilters.location,
      roomType: appliedFilters.roomType,
      minRent: appliedFilters.minRent,
      maxRent: appliedFilters.maxRent,
      availability: appliedFilters.availability,
      availableBefore: appliedFilters.availableBefore,
      amenities: appliedFilters.amenities,
      page: currentPage,
      limit: 9,
    })
      .then((data) => {
        if (!active) return;
        setRooms(data.rooms || []);
        setPagination(
          data.pagination || { page: 1, limit: 9, total: 0, totalPages: 1 },
        );
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setRooms([]);
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoadedKey(queryKey);
      });

    return () => {
      active = false;
    };
  }, [appliedFilters, currentPage, queryKey]);

  const loading = loadedKey !== queryKey;

  function handleDraftChange(field, value) {
    setDraftState((prev) => {
      const base = prev.key === paramsKey ? prev.values : appliedFilters;
      return {
        key: paramsKey,
        values: { ...base, [field]: value },
      };
    });
  }

  function handleToggleAmenity(amenity) {
    setDraftState((prev) => {
      const base = prev.key === paramsKey ? prev.values : appliedFilters;
      const exists = base.amenities.includes(amenity);
      return {
        key: paramsKey,
        values: {
          ...base,
          amenities: exists
            ? base.amenities.filter((item) => item !== amenity)
            : [...base.amenities, amenity],
        },
      };
    });
  }

  function writeParams(nextFilters, nextPage = 1) {
    const params = new URLSearchParams();
    if (nextFilters.search.trim()) params.set("search", nextFilters.search.trim());
    if (nextFilters.location) params.set("location", nextFilters.location);
    if (nextFilters.roomType) params.set("roomType", nextFilters.roomType);
    if (nextFilters.minRent) params.set("minRent", nextFilters.minRent);
    if (nextFilters.maxRent) params.set("maxRent", nextFilters.maxRent);
    if (nextFilters.availability && nextFilters.availability !== "all") {
      params.set("availability", nextFilters.availability);
    }
    if (nextFilters.availableBefore) {
      params.set("availableBefore", nextFilters.availableBefore);
    }
    if (nextFilters.amenities.length > 0) {
      params.set("amenities", nextFilters.amenities.join(","));
    }
    if (nextPage > 1) params.set("page", String(nextPage));
    setSearchParams(params);
  }

  function handleApply() {
    writeParams(draftFilters, 1);
  }

  function handleReset() {
    const empty = {
      search: "",
      location: "",
      roomType: "",
      minRent: "",
      maxRent: "",
      availability: "all",
      availableBefore: "",
      amenities: [],
    };
    setDraftState({ key: "", values: empty });
    setSearchParams(new URLSearchParams());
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

  const activeCount = countActiveFilters(appliedFilters);
  const startIndex =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endIndex = Math.min(
    pagination.page * pagination.limit,
    pagination.total,
  );

  return (
    <Container className="py-10 md:py-11">
      <div className="mb-6">
        <h1 className="text-[32px] leading-[1.13] font-semibold tracking-[0.13px] text-[#000000] md:text-[40px] md:leading-[1.1] md:tracking-normal">
          Rooms in Kathmandu Valley
        </h1>
        <p className="mt-2 text-[17px] leading-[1.47] tracking-[-0.37px] text-[#6E6E73]">
          Filter by area, monthly rent in NPR, room type, availability, and
          amenities.
        </p>
      </div>

      <RoomFilters
        filters={draftFilters}
        options={options}
        onChange={handleDraftChange}
        onToggleAmenity={handleToggleAmenity}
        onApply={handleApply}
        onReset={handleReset}
        activeFilterCount={countActiveFilters(draftFilters)}
      />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-b border-[#D2D2D7] pb-3">
        <p className="text-[14px] text-[#1D1D1F]">
          {loading
            ? "Loading rooms..."
            : pagination.total === 0
              ? "0 rooms found"
              : `Showing ${startIndex}-${endIndex} of ${pagination.total} room${pagination.total === 1 ? "" : "s"}`}
          {activeCount > 0 && !loading
            ? ` (${activeCount} filter${activeCount === 1 ? "" : "s"} applied)`
            : ""}
        </p>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[44px] items-center text-[14px] text-[#2997FF] hover:text-[#0066CC] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
          >
            Clear all filters
          </button>
        )}
      </div>

      <Alert className="mt-4">{error}</Alert>

      {loading ? (
        <p className="py-12 text-center text-[17px] text-[#6E6E73]">
          Fetching listings...
        </p>
      ) : rooms.length === 0 ? (
        <div className="mt-8 border border-[#D2D2D7] bg-[#F5F5F7] p-8 text-center">
          <h2 className="text-[24px] font-semibold text-[#000000]">
            No rooms match your filters
          </h2>
          <p className="mt-2 text-[14px] text-[#6E6E73]">
            Try widening your rent range, removing an amenity, or resetting all
            filters.
          </p>
          <div className="mt-5 flex justify-center">
            <Button type="button" onClick={handleReset}>
              Reset filters
            </Button>
          </div>
        </div>
      ) : (
        <>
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

          {pagination.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-between border-t border-[#D2D2D7] pt-6">
              <Button
                type="button"
                variant="secondary"
                disabled={pagination.page <= 1}
                onClick={() => writeParams(appliedFilters, pagination.page - 1)}
              >
                Previous
              </Button>
              <span className="text-[14px] text-[#6E6E73]">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                type="button"
                variant="secondary"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => writeParams(appliedFilters, pagination.page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </Container>
  );
}
