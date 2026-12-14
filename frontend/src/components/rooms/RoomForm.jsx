import { useState } from "react";
import Input from "../ui/Input";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { validateRoomForm } from "../../utils/validators";
import { toInputDate } from "../../utils/formatters";

function buildInitialState(initialRoom, defaultContactName) {
  if (!initialRoom) {
    return {
      title: "",
      rentNpr: "",
      location: "",
      landmark: "",
      roomType: "",
      availability: "Available",
      availableFrom: "",
      description: "",
      amenities: [],
      imageUrl: "",
      contactName: defaultContactName || "",
      contactPhone: "",
      contactNote: "",
    };
  }
  return {
    title: initialRoom.title || "",
    rentNpr: initialRoom.rent_npr ? String(initialRoom.rent_npr) : "",
    location: initialRoom.location || "",
    landmark: initialRoom.landmark || "",
    roomType: initialRoom.room_type || "",
    availability: initialRoom.availability || "Available",
    availableFrom: toInputDate(initialRoom.available_from),
    description: initialRoom.description || "",
    amenities: Array.isArray(initialRoom.amenities) ? initialRoom.amenities : [],
    imageUrl: initialRoom.image_url || "",
    contactName: initialRoom.contact_name || initialRoom.owner_name || "",
    contactPhone: initialRoom.contact_phone || "",
    contactNote: initialRoom.contact_note || "",
  };
}

export default function RoomForm({
  initialRoom = null,
  defaultContactName = "",
  options,
  onSubmit,
  onCancel,
  submitting = false,
  serverError = "",
}) {
  const [form, setForm] = useState(() =>
    buildInitialState(initialRoom, defaultContactName),
  );
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function toggleAmenity(item) {
    setForm((prev) => {
      const exists = prev.amenities.includes(item);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== item)
          : [...prev.amenities, item],
      };
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validateRoomForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    await onSubmit({
      title: form.title.trim(),
      rentNpr: Number(form.rentNpr),
      location: form.location,
      landmark: form.landmark.trim(),
      roomType: form.roomType,
      availability: form.availability,
      availableFrom: form.availableFrom || null,
      description: form.description.trim(),
      amenities: form.amenities,
      imageUrl: form.imageUrl.trim(),
      contactName: form.contactName.trim(),
      contactPhone: form.contactPhone.trim(),
      contactNote: form.contactNote.trim(),
    });
  }

  const selectClass =
    "min-h-[44px] w-full rounded-[8px] border border-[#D2D2D7] bg-[#FFFFFF] px-3 text-[17px] text-[#1D1D1F] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0071E3]";

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <Alert>{serverError}</Alert>

      <div className="grid gap-4 md:grid-cols-2">
        <Input
          id="room-title"
          name="title"
          label="Listing title"
          placeholder="e.g. Bright Single Room near Pulchowk"
          value={form.title}
          onChange={handleChange}
          error={errors.title}
        />

        <Input
          id="room-rent"
          name="rentNpr"
          type="number"
          min="500"
          step="100"
          label="Monthly rent (NPR)"
          placeholder="e.g. 8500"
          value={form.rentNpr}
          onChange={handleChange}
          error={errors.rentNpr}
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="room-location"
            className="text-[14px] font-semibold text-[#1D1D1F]"
          >
            Kathmandu Valley area
          </label>
          <select
            id="room-location"
            name="location"
            value={form.location}
            onChange={handleChange}
            aria-invalid={errors.location ? "true" : "false"}
            className={selectClass}
          >
            <option value="">Select area</option>
            {options.areas.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
          {errors.location && (
            <p className="text-[12px] font-semibold text-[#B64400]">
              {errors.location}
            </p>
          )}
        </div>

        <Input
          id="room-landmark"
          name="landmark"
          label="Nearby landmark"
          placeholder="e.g. 5 min walk from Pulchowk Campus"
          value={form.landmark}
          onChange={handleChange}
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="room-type"
            className="text-[14px] font-semibold text-[#1D1D1F]"
          >
            Room type
          </label>
          <select
            id="room-type"
            name="roomType"
            value={form.roomType}
            onChange={handleChange}
            aria-invalid={errors.roomType ? "true" : "false"}
            className={selectClass}
          >
            <option value="">Select room type</option>
            {options.roomTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.roomType && (
            <p className="text-[12px] font-semibold text-[#B64400]">
              {errors.roomType}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="room-availability"
              className="text-[14px] font-semibold text-[#1D1D1F]"
            >
              Availability
            </label>
            <select
              id="room-availability"
              name="availability"
              value={form.availability}
              onChange={handleChange}
              className={selectClass}
            >
              {options.availabilityOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="room-available-from"
            name="availableFrom"
            type="date"
            label="Available from"
            value={form.availableFrom}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="room-description"
          className="text-[14px] font-semibold text-[#1D1D1F]"
        >
          Description
        </label>
        <textarea
          id="room-description"
          name="description"
          rows={4}
          placeholder="Describe room size, floor, water supply, house rules, and commute."
          value={form.description}
          onChange={handleChange}
          aria-invalid={errors.description ? "true" : "false"}
          className={`w-full rounded-[8px] border bg-[#FFFFFF] p-3 text-[17px] text-[#1D1D1F] outline-none placeholder:text-[#86868B] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0071E3] ${
            errors.description ? "border-[#B64400]" : "border-[#D2D2D7]"
          }`}
        />
        {errors.description && (
          <p className="text-[12px] font-semibold text-[#B64400]">
            {errors.description}
          </p>
        )}
      </div>

      <div>
        <p className="text-[14px] font-semibold text-[#1D1D1F]">Amenities</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {options.amenities.map((amenity) => {
            const active = form.amenities.includes(amenity);
            return (
              <button
                key={amenity}
                type="button"
                onClick={() => toggleAmenity(amenity)}
                aria-pressed={active}
                className={`min-h-[36px] cursor-pointer rounded-full border px-3.5 text-[12px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] ${
                  active
                    ? "border-[#0071E3] bg-[#0071E3] text-[#FFFFFF]"
                    : "border-[#D2D2D7] bg-[#FFFFFF] text-[#1D1D1F] hover:border-[#0071E3]"
                }`}
              >
                {amenity}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Input
          id="room-image-url"
          name="imageUrl"
          label="Photo URL (optional)"
          placeholder="https://example.com/room.jpg"
          value={form.imageUrl}
          onChange={handleChange}
          error={errors.imageUrl}
        />

        <Input
          id="room-contact-name"
          name="contactName"
          label="Contact person name"
          placeholder="Your name"
          value={form.contactName}
          onChange={handleChange}
        />

        <Input
          id="room-contact-phone"
          name="contactPhone"
          label="Contact phone number"
          placeholder="e.g. 9841000000"
          value={form.contactPhone}
          onChange={handleChange}
          error={errors.contactPhone}
        />

        <Input
          id="room-contact-note"
          name="contactNote"
          label="Contact note (optional)"
          placeholder="e.g. Call between 9 AM and 6 PM"
          value={form.contactNote}
          onChange={handleChange}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Button type="submit" disabled={submitting}>
          {submitting
            ? "Saving listing..."
            : initialRoom
              ? "Save changes"
              : "Publish listing"}
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
