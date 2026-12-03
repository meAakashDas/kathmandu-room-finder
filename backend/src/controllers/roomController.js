import { AppError } from "../utils/AppError.js";
import { formatRoomResponse } from "../utils/formatRoom.js";
import {
  AMENITY_OPTIONS,
  AVAILABILITY_OPTIONS,
  KATHMANDU_AREAS,
  ROOM_TYPES,
} from "../data/roomOptions.js";
import {
  parsePositiveInt,
  validateAndNormalizeRoom,
  validateAvailabilityUpdate,
  validateRoomQuery,
} from "../utils/validator.js";
import {
  deleteRoomById,
  findRoomById,
  findRooms,
  findRoomsByOwner,
  insertRoom,
  updateRoomAvailabilityById,
  updateRoomById,
} from "../models/roomModel.js";

export function getRoomOptions(req, res) {
  res.json({
    areas: KATHMANDU_AREAS,
    roomTypes: ROOM_TYPES,
    availabilityOptions: AVAILABILITY_OPTIONS,
    amenities: AMENITY_OPTIONS,
  });
}

export async function listRooms(req, res) {
  const { error, filters } = validateRoomQuery(req.query);
  if (error) {
    throw new AppError(error, 400);
  }

  const { rows, total } = await findRooms(filters, req.userId || null);
  const isAuthenticated = Boolean(req.userId);

  res.json({
    rooms: rows.map((room) => formatRoomResponse(room, isAuthenticated)),
    filters: {
      search: filters.search,
      location: filters.location,
      roomType: filters.roomType,
      availability: filters.availability || "all",
      availableBefore: filters.availableBefore || null,
      minRent: filters.minRent ?? null,
      maxRent: filters.maxRent ?? null,
      amenities: filters.amenities,
    },
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit) || 1,
    },
  });
}

export async function getRoom(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    throw new AppError("Invalid room ID", 400);
  }

  const room = await findRoomById(id, req.userId || null);
  if (!room) {
    throw new AppError("Room listing not found", 404);
  }

  res.json({
    room: formatRoomResponse(room, Boolean(req.userId)),
  });
}

export async function listMyRooms(req, res) {
  const rooms = await findRoomsByOwner(req.userId);
  res.json({
    rooms: rooms.map((room) => formatRoomResponse(room, true)),
  });
}

export async function createRoom(req, res) {
  const { error, data } = validateAndNormalizeRoom(req.body, req.user.name);
  if (error) {
    throw new AppError(error, 400);
  }

  const created = await insertRoom({
    ...data,
    owner_id: req.userId,
    is_sample: false,
  });

  const room = await findRoomById(created.id, req.userId);
  res.status(201).json({
    message: "Room listing created",
    room: formatRoomResponse(room, true),
  });
}

export async function updateRoom(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    throw new AppError("Invalid room ID", 400);
  }

  const existing = await findRoomById(id, req.userId);
  if (!existing) {
    throw new AppError("Room listing not found", 404);
  }
  if (existing.owner_id !== req.userId) {
    throw new AppError("You can only edit your own listings", 403);
  }

  const { error, data } = validateAndNormalizeRoom(req.body, req.user.name);
  if (error) {
    throw new AppError(error, 400);
  }

  await updateRoomById(id, data);
  const updated = await findRoomById(id, req.userId);
  res.json({
    message: "Room listing updated",
    room: formatRoomResponse(updated, true),
  });
}

export async function updateRoomAvailability(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    throw new AppError("Invalid room ID", 400);
  }

  const existing = await findRoomById(id, req.userId);
  if (!existing) {
    throw new AppError("Room listing not found", 404);
  }
  if (existing.owner_id !== req.userId) {
    throw new AppError("You can only update your own listings", 403);
  }

  const { error, data } = validateAvailabilityUpdate(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  await updateRoomAvailabilityById(id, data.availability, data.available_from);
  const updated = await findRoomById(id, req.userId);
  res.json({
    message: "Room availability updated",
    room: formatRoomResponse(updated, true),
  });
}

export async function deleteRoom(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    throw new AppError("Invalid room ID", 400);
  }

  const existing = await findRoomById(id, req.userId);
  if (!existing) {
    throw new AppError("Room listing not found", 404);
  }
  if (existing.owner_id !== req.userId) {
    throw new AppError("You can only delete your own listings", 403);
  }

  const removed = await deleteRoomById(id);
  res.json({
    message: "Room listing deleted",
    room: removed,
  });
}
