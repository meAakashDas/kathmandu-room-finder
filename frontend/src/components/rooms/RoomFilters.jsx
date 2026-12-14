import Input from "../ui/Input";
import Button from "../ui/Button";

export default function RoomFilters({
  filters,
  options,
  onChange,
  onToggleAmenity,
  onApply,
  onReset,
  activeFilterCount,
}) {
  function handleSubmit(e) {
    e.preventDefault();
    onApply();
  }

  const selectClass =
    "min-h-[44px] w-full rounded-[8px] border border-[#D2D2D7] bg-[#FFFFFF] px-3 text-[14px] text-[#1D1D1F] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0071E3]";

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#D2D2D7] bg-[#F5F5F7] p-5"
    >
      <div className="grid gap-4 md:grid-cols-3">
        <Input
          id="filter-search"
          label="Keyword"
          placeholder="Area, landmark, or title"
          value={filters.search}
          onChange={(e) => onChange("search", e.target.value)}
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="filter-location"
            className="text-[14px] font-semibold text-[#1D1D1F]"
          >
            Kathmandu Valley Area
          </label>
          <select
            id="filter-location"
            value={filters.location}
            onChange={(e) => onChange("location", e.target.value)}
            className={selectClass}
          >
            <option value="">All areas</option>
            {options.areas.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="filter-room-type"
            className="text-[14px] font-semibold text-[#1D1D1F]"
          >
            Room Type
          </label>
          <select
            id="filter-room-type"
            value={filters.roomType}
            onChange={(e) => onChange("roomType", e.target.value)}
            className={selectClass}
          >
            <option value="">All room types</option>
            {options.roomTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <Input
          id="filter-min-rent"
          type="number"
          min="0"
          step="500"
          label="Min Rent (NPR)"
          placeholder="e.g. 5000"
          value={filters.minRent}
          onChange={(e) => onChange("minRent", e.target.value)}
        />

        <Input
          id="filter-max-rent"
          type="number"
          min="0"
          step="500"
          label="Max Rent (NPR)"
          placeholder="e.g. 20000"
          value={filters.maxRent}
          onChange={(e) => onChange("maxRent", e.target.value)}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="filter-availability"
              className="text-[14px] font-semibold text-[#1D1D1F]"
            >
              Availability
            </label>
            <select
              id="filter-availability"
              value={filters.availability}
              onChange={(e) => onChange("availability", e.target.value)}
              className={selectClass}
            >
              <option value="all">All</option>
              {options.availabilityOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="filter-available-before"
            type="date"
            label="Available by"
            value={filters.availableBefore}
            onChange={(e) => onChange("availableBefore", e.target.value)}
          />
        </div>
      </div>

      <div className="mt-4 border-t border-[#D2D2D7] pt-4">
        <p className="text-[14px] font-semibold text-[#1D1D1F]">Amenities</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {options.amenities.map((amenity) => {
            const selected = filters.amenities.includes(amenity);
            return (
              <button
                key={amenity}
                type="button"
                onClick={() => onToggleAmenity(amenity)}
                aria-pressed={selected}
                className={`min-h-[36px] cursor-pointer rounded-full border px-3.5 text-[12px] font-semibold transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] ${
                  selected
                    ? "border-[#0071E3] bg-[#0071E3] text-[#FFFFFF]"
                    : "border-[#D2D2D7] bg-[#FFFFFF] text-[#1D1D1F] hover:border-[#0071E3]"
                }`}
              >
                {amenity}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-[#6E6E73]">
          {activeFilterCount > 0
            ? `${activeFilterCount} filter${activeFilterCount === 1 ? "" : "s"} active`
            : "No filters active"}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {activeFilterCount > 0 && (
            <Button
              type="button"
              variant="secondary"
              onClick={onReset}
              className="bg-[#FFFFFF] border border-[#D2D2D7]"
            >
              Reset filters
            </Button>
          )}
          <Button type="submit" className="text-[14px]">
            Apply filters
          </Button>
        </div>
      </div>
    </form>
  );
}
