import { Router } from "express";
import {
  listSavedRooms,
  saveRoom,
  unsaveRoom,
} from "../controllers/savedController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);
router.get("/", listSavedRooms);
router.post("/:roomId", saveRoom);
router.delete("/:roomId", unsaveRoom);

export default router;
