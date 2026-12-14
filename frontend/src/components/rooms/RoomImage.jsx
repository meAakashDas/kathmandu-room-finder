import { useState } from "react";

export default function RoomImage({
  imageUrl,
  title,
  roomType,
  location,
  className = "h-48",
}) {
  const [failedUrl, setFailedUrl] = useState("");
  const showFallback = !imageUrl || failedUrl === imageUrl;

  if (showFallback) {
    return (
      <div
        className={`flex w-full flex-col items-center justify-center border-b border-[#D2D2D7] bg-[#F5F5F7] px-4 text-center ${className}`}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-[#86868B]"
        >
          <path
            d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
        <p className="mt-2 text-[12px] font-semibold text-[#1D1D1F]">
          {roomType || "Room"}
        </p>
        {location && (
          <p className="text-[12px] text-[#6E6E73]">{location}</p>
        )}
      </div>
    );
  }

  return (
    <div className={`w-full overflow-hidden border-b border-[#D2D2D7] bg-[#F5F5F7] ${className}`}>
      <img
        src={imageUrl}
        alt={title}
        onError={() => setFailedUrl(imageUrl)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
