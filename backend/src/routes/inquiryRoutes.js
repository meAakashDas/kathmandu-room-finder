import { Router } from "express";
import {
  listReceivedInquiries,
  listSentInquiries,
  sendInquiry,
} from "../controllers/inquiryController.js";
import { protect, requireOwner } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);
router.post("/", sendInquiry);
router.get("/sent", listSentInquiries);
router.get("/received", requireOwner, listReceivedInquiries);

export default router;
