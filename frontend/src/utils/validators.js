const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,25}$/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!password) {
    errors.password = "Password is required";
  }
  return errors;
}

export function validateRegister({ name, email, password, confirmPassword, role }) {
  const errors = {};
  if (name.trim().length < 2 || name.trim().length > 100) {
    errors.name = "Name must be between 2 and 100 characters";
  }
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  }
  if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }
  if (role !== "renter" && role !== "owner") {
    errors.role = "Choose renter or owner";
  }
  return errors;
}

export function validateRoomForm(form) {
  const errors = {};
  const title = form.title.trim();
  const rent = Number(form.rentNpr);
  const description = form.description.trim();
  const phone = form.contactPhone.trim();
  const imageUrl = form.imageUrl.trim();

  if (title.length < 3 || title.length > 140) {
    errors.title = "Title must be between 3 and 140 characters";
  }
  if (!Number.isInteger(rent) || rent < 500 || rent > 500000) {
    errors.rentNpr = "Rent must be a whole number between NPR 500 and 500,000";
  }
  if (!form.location) {
    errors.location = "Select a Kathmandu Valley area";
  }
  if (!form.roomType) {
    errors.roomType = "Select a room type";
  }
  if (description.length < 10 || description.length > 2000) {
    errors.description = "Description must be between 10 and 2000 characters";
  }
  if (!PHONE_REGEX.test(phone)) {
    errors.contactPhone = "Enter a valid contact phone number (7 to 25 chars)";
  }
  if (imageUrl) {
    try {
      const parsed = new URL(imageUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        errors.imageUrl = "Image URL must start with http:// or https://";
      }
    } catch {
      errors.imageUrl = "Enter a valid image URL or leave blank";
    }
  }
  return errors;
}

export function validateInquiryForm(form) {
  const errors = {};
  if (!PHONE_REGEX.test(form.senderPhone.trim())) {
    errors.senderPhone = "Enter a valid phone number (7 to 25 chars)";
  }
  if (form.message.trim().length < 10 || form.message.trim().length > 1000) {
    errors.message = "Message must be between 10 and 1000 characters";
  }
  return errors;
}
