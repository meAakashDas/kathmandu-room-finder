import {
  AVAILABILITY_OPTIONS,
  KATHMANDU_AREAS,
  ROOM_TYPES,
} from "../data/roomOptions.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,25}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const USER_ROLES = ["renter", "owner"];

export function parsePositiveInt(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    return null;
  }
  return num;
}

function isValidDateString(value) {
  if (!DATE_REGEX.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateRegister(body) {
  const { name, email, password, role } = body ?? {};
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Name, email and password are required";
  }
  if (name.trim().length < 2 || name.trim().length > 100) {
    return "Name must be between 2 and 100 characters";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  if (role !== undefined && !USER_ROLES.includes(role)) {
    return "Role must be renter or owner";
  }
  return null;
}

export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  return null;
}

export function validateAndNormalizeRoom(body, fallbackContactName = "") {
  const input = body ?? {};
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const rawRent = input.rentNpr ?? input.rent_npr;
  const rentNpr = Number(rawRent);
  const location =
    typeof input.location === "string" ? input.location.trim() : "";
  const landmark =
    typeof input.landmark === "string" ? input.landmark.trim() : "";
  const roomType = input.roomType ?? input.room_type;
  const availability = input.availability ?? "Available";
  const rawAvailableFrom = input.availableFrom ?? input.available_from ?? "";
  const availableFrom =
    typeof rawAvailableFrom === "string" ? rawAvailableFrom.trim() : "";
  const description =
    typeof input.description === "string" ? input.description.trim() : "";
  const rawImageUrl = input.imageUrl ?? input.image_url ?? "";
  const imageUrl = typeof rawImageUrl === "string" ? rawImageUrl.trim() : "";
  const rawPhone = input.contactPhone ?? input.contact_phone ?? "";
  const contactPhone = typeof rawPhone === "string" ? rawPhone.trim() : "";
  const rawNote = input.contactNote ?? input.contact_note ?? "";
  const contactNote = typeof rawNote === "string" ? rawNote.trim() : "";
  const rawContactName =
    input.contactName ?? input.contact_name ?? fallbackContactName;
  const contactName =
    typeof rawContactName === "string" ? rawContactName.trim() : "";

  if (title.length < 3 || title.length > 140) {
    return { error: "Title must be between 3 and 140 characters" };
  }
  if (!Number.isInteger(rentNpr) || rentNpr < 500 || rentNpr > 500000) {
    return {
      error: "Monthly rent in NPR must be a whole number between 500 and 500000",
    };
  }
  if (!KATHMANDU_AREAS.includes(location)) {
    return {
      error: `Location must be one of: ${KATHMANDU_AREAS.join(", ")}`,
    };
  }
  if (landmark.length > 140) {
    return { error: "Landmark must be at most 140 characters" };
  }
  if (!ROOM_TYPES.includes(roomType)) {
    return {
      error: `Room type must be one of: ${ROOM_TYPES.join(", ")}`,
    };
  }
  if (!AVAILABILITY_OPTIONS.includes(availability)) {
    return { error: "Availability must be Available or Occupied" };
  }
  if (availableFrom && !isValidDateString(availableFrom)) {
    return { error: "Available date must use YYYY-MM-DD format" };
  }
  if (description.length < 10 || description.length > 2000) {
    return { error: "Description must be between 10 and 2000 characters" };
  }
  if (imageUrl && (imageUrl.length > 500 || !isValidHttpUrl(imageUrl))) {
    return { error: "Image URL must be a valid http or https link" };
  }
  if (!PHONE_REGEX.test(contactPhone)) {
    return { error: "Contact phone number must be 7 to 25 valid characters" };
  }
  if (contactNote.length > 200) {
    return { error: "Contact note must be at most 200 characters" };
  }
  if (contactName.length > 100) {
    return { error: "Contact name must be at most 100 characters" };
  }

  let amenities = [];
  if (Array.isArray(input.amenities)) {
    amenities = input.amenities
      .filter((item) => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
  } else if (typeof input.amenities === "string" && input.amenities.trim()) {
    amenities = input.amenities
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  const uniqueAmenities = [...new Set(amenities)].slice(0, 15);
  if (uniqueAmenities.some((item) => item.length > 40)) {
    return { error: "Each amenity must be at most 40 characters" };
  }

  return {
    data: {
      title,
      rent_npr: rentNpr,
      location,
      landmark,
      room_type: roomType,
      availability,
      available_from: availableFrom || null,
      description,
      amenities: uniqueAmenities,
      image_url: imageUrl,
      contact_phone: contactPhone,
      contact_note: contactNote,
      contact_name: contactName,
    },
  };
}

export function validateAvailabilityUpdate(body) {
  const input = body ?? {};
  const availability = input.availability;
  const rawAvailableFrom = input.availableFrom ?? input.available_from ?? "";
  const availableFrom =
    typeof rawAvailableFrom === "string" ? rawAvailableFrom.trim() : "";

  if (!AVAILABILITY_OPTIONS.includes(availability)) {
    return { error: "Availability must be Available or Occupied" };
  }
  if (availableFrom && !isValidDateString(availableFrom)) {
    return { error: "Available date must use YYYY-MM-DD format" };
  }

  return {
    data: {
      availability,
      available_from: availableFrom || null,
    },
  };
}

export function validateRoomQuery(query) {
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const location =
    typeof query.location === "string" ? query.location.trim() : "";
  const roomType =
    typeof query.roomType === "string" ? query.roomType.trim() : "";
  const availability =
    typeof query.availability === "string" ? query.availability.trim() : "";
  const rawAvailableBefore =
    typeof query.availableBefore === "string"
      ? query.availableBefore.trim()
      : typeof query.availableFrom === "string"
        ? query.availableFrom.trim()
        : "";

  if (location && !KATHMANDU_AREAS.includes(location)) {
    return { error: "Invalid location filter" };
  }
  if (roomType && !ROOM_TYPES.includes(roomType)) {
    return { error: "Invalid roomType filter" };
  }
  if (
    availability &&
    availability !== "all" &&
    !AVAILABILITY_OPTIONS.includes(availability)
  ) {
    return { error: "Invalid availability filter" };
  }
  if (rawAvailableBefore && !isValidDateString(rawAvailableBefore)) {
    return { error: "availableBefore must use YYYY-MM-DD format" };
  }

  let minRent;
  if (query.minRent !== undefined && query.minRent !== "") {
    minRent = Number(query.minRent);
    if (!Number.isInteger(minRent) || minRent < 0) {
      return { error: "minRent must be a non-negative whole number" };
    }
  }

  let maxRent;
  if (query.maxRent !== undefined && query.maxRent !== "") {
    maxRent = Number(query.maxRent);
    if (!Number.isInteger(maxRent) || maxRent < 0) {
      return { error: "maxRent must be a non-negative whole number" };
    }
  }

  if (minRent !== undefined && maxRent !== undefined && minRent > maxRent) {
    return { error: "minRent cannot be greater than maxRent" };
  }

  let amenities = [];
  if (Array.isArray(query.amenities)) {
    amenities = query.amenities
      .filter((item) => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
  } else if (typeof query.amenities === "string" && query.amenities.trim()) {
    amenities = query.amenities
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  const page = query.page !== undefined ? Number(query.page) : 1;
  const limit = query.limit !== undefined ? Number(query.limit) : 12;

  if (!Number.isInteger(page) || page < 1) {
    return { error: "page must be a positive whole number" };
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    return { error: "limit must be a whole number between 1 and 50" };
  }

  return {
    filters: {
      search,
      location,
      roomType,
      availability: availability === "all" ? "" : availability,
      availableBefore: rawAvailableBefore,
      minRent,
      maxRent,
      amenities: [...new Set(amenities)],
      page,
      limit,
      offset: (page - 1) * limit,
    },
  };
}

export function validateInquiryInput(body) {
  const input = body ?? {};
  const roomId = parsePositiveInt(input.roomId ?? input.room_id);
  const rawPhone = input.senderPhone ?? input.sender_phone ?? "";
  const senderPhone = typeof rawPhone === "string" ? rawPhone.trim() : "";
  const rawDate = input.moveInDate ?? input.move_in_date ?? "";
  const moveInDate = typeof rawDate === "string" ? rawDate.trim() : "";
  const message =
    typeof input.message === "string" ? input.message.trim() : "";

  if (!roomId) {
    return { error: "Valid roomId is required" };
  }
  if (!PHONE_REGEX.test(senderPhone)) {
    return { error: "Your phone number must be 7 to 25 valid characters" };
  }
  if (moveInDate && !isValidDateString(moveInDate)) {
    return { error: "Move-in date must use YYYY-MM-DD format" };
  }
  if (message.length < 10 || message.length > 1000) {
    return { error: "Message must be between 10 and 1000 characters" };
  }

  return {
    data: {
      roomId,
      senderPhone,
      moveInDate: moveInDate || null,
      message,
    },
  };
}
