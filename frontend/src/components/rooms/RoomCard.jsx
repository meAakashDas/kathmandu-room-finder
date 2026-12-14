import { Link } from "react-router-dom";
import Card from "../ui/Card";
import Button from "../ui/Button";
import RoomImage from "./RoomImage";
import { formatNpr } from "../../utils/formatters";

export default function RoomCard({
  room,
  onToggleSave,
  savingId,
  showSaveButton = true,
}) {
  const isSaving = savingId === room.id;

  return (
    <Card className="flex flex-col justify-between">
      <div>
        <RoomImage
          imageUrl={room.image_url}
          title={room.title}
          roomType={room.room_type}
          location={room.location}
        />

        <div className="p-5">
          {room.is_sample && (
            <p className="mb-2 text-[12px] font-semibold tracking-[-0.12px] text-[#B64400]">
              {room.demo_label || "Demo listing — sample data only"}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 text-[12px] text-[#6E6E73]">
            <span>{room.room_type}</span>
            <span
              className={
                room.availability === "Available"
                  ? "font-semibold text-[#0066CC]"
                  : "text-[#6E6E73]"
              }
            >
              {room.availability}
            </span>
          </div>

          <h3 className="mt-2 text-[19px] leading-[1.21] font-semibold tracking-[0.23px] text-[#000000]">
            <Link
              to={`/rooms/${room.id}`}
              className="hover:text-[#0071E3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
            >
              {room.title}
            </Link>
          </h3>

          <p className="mt-2 text-[17px] font-semibold tracking-[-0.37px] text-[#1D1D1F]">
            {formatNpr(room.rent_npr)}{" "}
            <span className="text-[14px] font-normal text-[#6E6E73]">
              / month
            </span>
          </p>

          <p className="mt-1 text-[14px] leading-[1.29] text-[#1D1D1F]">
            {room.location}
          </p>
          {room.landmark && (
            <p className="mt-1 text-[12px] leading-[1.33] text-[#6E6E73]">
              {room.landmark}
            </p>
          )}

          {Array.isArray(room.amenities) && room.amenities.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {room.amenities.slice(0, 3).map((item) => (
                <span
                  key={item}
                  className="bg-[#F5F5F7] px-2.5 py-1 text-[12px] text-[#6E6E73]"
                >
                  {item}
                </span>
              ))}
              {room.amenities.length > 3 && (
                <span className="bg-[#F5F5F7] px-2.5 py-1 text-[12px] text-[#6E6E73]">
                  +{room.amenities.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-[#D2D2D7] py-4">
        <Button
          as={Link}
          to={`/rooms/${room.id}`}
          variant="primary"
          className="min-h-[44px] flex-1 px-4 text-[14px]"
        >
          View details
        </Button>
        {showSaveButton && onToggleSave && (
          <Button
            type="button"
            variant={room.is_saved ? "secondary" : "outline"}
            onClick={() => onToggleSave(room)}
            disabled={isSaving}
            aria-pressed={Boolean(room.is_saved)}
            className="min-h-[44px] px-4 text-[14px]"
          >
            {isSaving ? "..." : room.is_saved ? "Saved" : "Save"}
          </Button>
        )}
      </div>
    </Card>
  );
}
