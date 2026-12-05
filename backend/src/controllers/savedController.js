import { AppError } from "../utils/AppError.js";
import { formatRoomResponse } from "../utils/formatRoom.js";
import { parsePositiveInt } from "../utils/validator.js";
import { findRoomById } from "../models/roomModel.js";
import {
  findSavedRoomsByUser,
  removeSavedRoomForUser,
  saveRoomForUser,
} from "../models/savedModel.js";

export async function listSavedRooms(req, res) {
  const rooms = await findSavedRoomsByUser(req.userId);
  res.json({
    rooms: rooms.map((room) => formatRoomResponse(room, true)),
  });
}

export async function saveRoom(req, res) {
  const roomId = parsePositiveInt(req.params.roomId);
  if (!roomId) {
    throw new AppError("Invalid room ID", 400);
  }

  const room = await findRoomById(roomId);
  if (!room) {
    throw new AppError("Room listing not found", 404);
  }

  await saveRoomForUser(req.userId, roomId);
  res.status(200).json({
    message: "Room saved",
    roomId,
    saved: true,
  });
}

export async function unsaveRoom(req, res) {
  const roomId = parsePositiveInt(req.params.roomId);
  if (!roomId) {
    throw new AppError("Invalid room ID", 400);
  }

  await removeSavedRoomForUser(req.userId, roomId);
  res.json({
    message: "Room removed from saved list",
    roomId,
    saved: false,
  });
}
