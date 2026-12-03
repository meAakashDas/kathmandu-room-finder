import { Router } from "express";
import {
  createRoom,
  deleteRoom,
  getRoom,
  getRoomOptions,
  listMyRooms,
  listRooms,
  updateRoom,
  updateRoomAvailability,
} from "../controllers/roomController.js";
import {
  optionalAuth,
  protect,
  requireOwner,
} from "../middleware/authMiddleware.js";

const router = Router();

router.get("/options", getRoomOptions);
router.get("/", optionalAuth, listRooms);
router.get("/mine", protect, requireOwner, listMyRooms);
router.get("/:id", optionalAuth, getRoom);
router.post("/", protect, requireOwner, createRoom);
router.put("/:id", protect, requireOwner, updateRoom);
router.patch("/:id/availability", protect, requireOwner, updateRoomAvailability);
router.delete("/:id", protect, requireOwner, deleteRoom);

export default router;
