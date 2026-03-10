import React, { useState, useRef, useEffect } from "react";

interface OptionType {
  id: string | number;
  label: string;
  count?: number;
}

interface FilterDropdownProps {
  label: string;
  options: OptionType[];
  selectedValues: (string | number)[];
  onChange: (values: (string | number)[]) => void;
  multiSelect?: boolean;
  placeholder?: string;
}

const FilterDropdown: React.FC<FilterDropdownProps> = ({
  label,
  options,
  selectedValues,
  onChange,
  multiSelect = true,
  placeholder = "Tìm kiếm...",
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (id: string | number) => {
    if (multiSelect) {
      if (selectedValues.includes(id)) {
        onChange(selectedValues.filter((v) => v !== id));
      } else {
        onChange([...selectedValues, id]);
      }
    } else {
      onChange([id]);
      setOpen(false);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md text-sm bg-white hover:bg-gray-100 min-w-[120px]"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="font-medium">{label}</span>
        <span className="ml-1 text-xs text-gray-500">
          {selectedValues.length > 0 ? `(${selectedValues.length})` : ""}
        </span>
        <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
      </button>
      {open && (
        <div className="absolute left-0 mt-2 w-64 bg-white border rounded shadow-lg z-50 p-2">
          <input
            type="text"
            className="w-full px-2 py-1 mb-2 border border-gray-200 rounded text-sm focus:outline-none"
            placeholder={placeholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
          <div className="max-h-60 overflow-y-auto">
            {filteredOptions.length === 0 && (
              <div className="text-gray-400 text-sm px-2 py-2">Không có dữ liệu</div>
            )}
            {filteredOptions.map((opt) => (
              <label
                key={opt.id}
                className="flex items-center gap-2 px-2 py-1 rounded hover:bg-gray-100 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedValues.includes(opt.id)}
                  onChange={() => handleSelect(opt.id)}
                  className="accent-blue-600"
                />
                <span className="flex-1 text-sm">{opt.label}</span>
                {typeof opt.count === "number" && (
                  <span className="text-xs text-gray-500">{opt.count}</span>
                )}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterDropdown;
