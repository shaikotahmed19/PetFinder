import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";
import type { Pet } from "../features/model";
import { petTypeGroups } from "../features/petTypes";

export default function PetTypePicker({ form }: { form: UseFormReturn<Pet> }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const value = form.watch("type");
  const term = query.trim().toLowerCase();
  const groups = [
    ...petTypeGroups,
    { label: "Other", types: ["Other"] as const },
  ]
    .map((group) => ({
      ...group,
      types: group.types.filter((type) => type.toLowerCase().includes(term)),
    }))
    .filter((group) => group.types.length);

  useEffect(() => {
    if (open) search.current?.focus();
  }, [open]);
  useEffect(() => {
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);

  return (
    <div
      className="field pet-type-picker"
      ref={root}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          setOpen(false);
          trigger.current?.focus();
        }
        if (open && ["ArrowDown", "ArrowUp"].includes(event.key)) {
          const options = Array.from(
            root.current?.querySelectorAll<HTMLButtonElement>(
              ".pet-type-options button",
            ) ?? [],
          );
          if (!options.length) return;
          event.preventDefault();
          const index = options.indexOf(
            document.activeElement as HTMLButtonElement,
          );
          if (index === 0 && event.key === "ArrowUp") search.current?.focus();
          else
            options[
              index < 0
                ? event.key === "ArrowUp"
                  ? options.length - 1
                  : 0
                : (index + (event.key === "ArrowDown" ? 1 : -1)) %
                  options.length
            ]?.focus();
        }
      }}
    >
      <label id="pet-type-label" htmlFor="pet-type-trigger">
        Pet type
      </label>
      <button
        type="button"
        className="pet-type-trigger"
        id="pet-type-trigger"
        ref={trigger}
        aria-labelledby="pet-type-label pet-type-value"
        aria-expanded={open}
        aria-controls="pet-type-panel"
        onClick={() => {
          setQuery("");
          setOpen(!open);
        }}
      >
        <span id="pet-type-value">{value}</span>
        <ChevronDown size={17} aria-hidden="true" />
      </button>
      {open && (
        <div
          className="picker-popover pet-type-panel"
          id="pet-type-panel"
          role="group"
          aria-label="Choose pet type"
        >
          <div className="country-search">
            <Search size={16} aria-hidden="true" />
            <input
              ref={search}
              type="search"
              aria-label="Search pet types"
              placeholder="Search pet type…"
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="country-options pet-type-options">
            {groups.map((group) => (
              <div key={group.label}>
                <p className="country-group">{group.label}</p>
                {group.types.map((type) => (
                  <button
                    type="button"
                    key={type}
                    aria-pressed={value === type}
                    onClick={() => {
                      form.setValue("type", type, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                      setOpen(false);
                      trigger.current?.focus();
                    }}
                  >
                    <span>{type}</span>
                    {value === type && <Check size={16} aria-hidden="true" />}
                  </button>
                ))}
              </div>
            ))}
            {!groups.length && (
              <p className="helper" role="status">
                No matches. Try another name or clear your search to choose
                Other.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
