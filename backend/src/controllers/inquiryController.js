import { AppError } from "../utils/AppError.js";
import { validateInquiryInput } from "../utils/validator.js";
import { findRoomById } from "../models/roomModel.js";
import {
  createInquiry,
  findReceivedInquiries,
  findSentInquiries,
} from "../models/inquiryModel.js";

export async function sendInquiry(req, res) {
  const { error, data } = validateInquiryInput(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const room = await findRoomById(data.roomId);
  if (!room) {
    throw new AppError("Room listing not found", 404);
  }

  if (room.owner_id === req.userId) {
    throw new AppError("You cannot send an inquiry to your own listing", 400);
  }

  const inquiry = await createInquiry({
    roomId: data.roomId,
    senderId: req.userId,
    senderPhone: data.senderPhone,
    moveInDate: data.moveInDate,
    message: data.message,
  });

  res.status(201).json({
    message: room.is_sample
      ? "Inquiry recorded for sample demo listing"
      : "Inquiry sent to listing owner",
    inquiry,
  });
}

export async function listReceivedInquiries(req, res) {
  const inquiries = await findReceivedInquiries(req.userId);
  res.json({ inquiries });
}

export async function listSentInquiries(req, res) {
  const inquiries = await findSentInquiries(req.userId);
  res.json({ inquiries });
}
