import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Alert from "../ui/Alert";
import { sendInquiry } from "../../api/inquiries";
import { validateInquiryForm } from "../../utils/validators";

export default function RoomInquiryPanel({ room, user, location }) {
  const [inquiryForm, setInquiryForm] = useState({
    senderPhone: "",
    moveInDate: "",
    message: "",
  });
  const [inquiryErrors, setInquiryErrors] = useState({});
  const [inquiryError, setInquiryError] = useState("");
  const [inquirySuccess, setInquirySuccess] = useState("");
  const [sending, setSending] = useState(false);

  const isOwnListing = Boolean(user && room.owner_id === user.id);

  async function handleInquirySubmit(e) {
    e.preventDefault();
    setInquiryError("");
    setInquirySuccess("");
    const nextErrors = validateInquiryForm(inquiryForm);
    setInquiryErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSending(true);
    try {
      const data = await sendInquiry({
        roomId: room.id,
        senderPhone: inquiryForm.senderPhone.trim(),
        moveInDate: inquiryForm.moveInDate || null,
        message: inquiryForm.message.trim(),
      });
      setInquirySuccess(data.message || "Inquiry sent.");
      setInquiryForm((prev) => ({ ...prev, message: "", moveInDate: "" }));
    } catch (err) {
      setInquiryError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="border border-[#D2D2D7] bg-[#F5F5F7] p-6">
      <h2 className="text-[19px] font-semibold text-[#000000]">
        Contact lister
      </h2>

      {!user || room.contact_locked ? (
        <div className="mt-3 flex flex-col gap-3">
          <p className="text-[14px] leading-[1.4] text-[#6E6E73]">
            Sign in or create a free account to view the lister&apos;s phone
            number, save this room, and send an inquiry.
          </p>
          <Button
            as={Link}
            to="/login"
            state={{ from: location }}
            className="w-full"
          >
            Log in to contact
          </Button>
          <Button
            as={Link}
            to="/register"
            variant="outline"
            state={{ from: location }}
            className="w-full"
          >
            Create account
          </Button>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-5">
          <div className="border border-[#D2D2D7] bg-[#FFFFFF] p-4">
            <p className="text-[12px] font-semibold text-[#6E6E73]">
              Phone number
            </p>
            <a
              href={`tel:${room.contact_phone}`}
              className="mt-1 inline-block text-[17px] font-semibold text-[#0066CC] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
            >
              {room.contact_phone}
            </a>
            {room.contact_note && (
              <p className="mt-2 text-[12px] leading-[1.33] text-[#6E6E73]">
                {room.contact_note}
              </p>
            )}
          </div>

          {isOwnListing ? (
            <div className="border border-[#D2D2D7] bg-[#FFFFFF] p-4">
              <p className="text-[14px] text-[#1D1D1F]">
                This is your own listing.
              </p>
              <Button
                as={Link}
                to="/my-listings"
                variant="secondary"
                className="mt-3 w-full"
              >
                Manage in My Listings
              </Button>
            </div>
          ) : (
            <form
              onSubmit={handleInquirySubmit}
              noValidate
              className="flex flex-col gap-4"
            >
              <h3 className="text-[14px] font-semibold text-[#000000]">
                Send an inquiry
              </h3>
              <Alert type="success">{inquirySuccess}</Alert>
              <Alert>{inquiryError}</Alert>

              <Input
                id="inquiry-phone"
                label="Your phone number"
                placeholder="e.g. 9841000000"
                value={inquiryForm.senderPhone}
                onChange={(e) =>
                  setInquiryForm((prev) => ({
                    ...prev,
                    senderPhone: e.target.value,
                  }))
                }
                error={inquiryErrors.senderPhone}
              />

              <Input
                id="inquiry-move-in"
                type="date"
                label="Preferred move-in date (optional)"
                value={inquiryForm.moveInDate}
                onChange={(e) =>
                  setInquiryForm((prev) => ({
                    ...prev,
                    moveInDate: e.target.value,
                  }))
                }
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="inquiry-message"
                  className="text-[14px] font-semibold text-[#1D1D1F]"
                >
                  Message
                </label>
                <textarea
                  id="inquiry-message"
                  rows={4}
                  placeholder="Introduce yourself and ask about visiting hours or room details."
                  value={inquiryForm.message}
                  onChange={(e) =>
                    setInquiryForm((prev) => ({
                      ...prev,
                      message: e.target.value,
                    }))
                  }
                  aria-invalid={inquiryErrors.message ? "true" : "false"}
                  className={`w-full rounded-[8px] border bg-[#FFFFFF] p-3 text-[14px] text-[#1D1D1F] outline-none placeholder:text-[#86868B] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0071E3] ${
                    inquiryErrors.message
                      ? "border-[#B64400]"
                      : "border-[#D2D2D7]"
                  }`}
                />
                {inquiryErrors.message && (
                  <p className="text-[12px] font-semibold text-[#B64400]">
                    {inquiryErrors.message}
                  </p>
                )}
              </div>

              <Button type="submit" disabled={sending} className="w-full">
                {sending ? "Sending..." : "Send inquiry"}
              </Button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
