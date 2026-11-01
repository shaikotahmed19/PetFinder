import CountryFlag from "./CountryFlag";
import { detectCountry } from "../features/country";
import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Globe2,
  Search,
  Check,
} from "lucide-react";
import type { UseFormReturn } from "react-hook-form";
import { localDate, type Pet } from "../features/model";
const codes =
  "AF AL DZ AS AD AO AI AQ AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BQ BA BW BV BR IO BN BG BF BI CV KH CM CA KY CF TD CL CN CX CC CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF TF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT HM VA HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU NF MK MP NO OM PK PW PS PA PG PY PE PH PN PL PT PR QA RE RO RU RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SX SK SI SB SO ZA GS SS ES LK SD SR SJ SE CH SY TW TJ TZ TH TL TG TK TO TT TN TR TM TC TV UG UA AE GB US UM UY UZ VU VE VN VG VI WF EH YE ZM ZW".split(
    " ",
  );
const names = new Intl.DisplayNames(["en"], { type: "region" });
const countries = codes
  .map((code) => ({ code, name: names.of(code) || code }))
  .sort((a, b) => a.name.localeCompare(b.name));
const quick = ["US", "GB", "CA", "AU", "BD"];
function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export default function LocationPickers({
  form,
  kind,
}: {
  form: UseFormReturn<Pet>;
  kind: "date" | "time" | "country";
}) {
  const value = form.watch(kind);
  const found = form.watch("notice") === "found";
  const selectedCountry = countries.find((c) => c.name === value);
  const [suggestion] = useState(() => detectCountry());
  const [open, setOpen] = useState(false);
  const pickerRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const dismiss = (event: PointerEvent) => {
      const picker = pickerRef.current;
      if (
        picker?.open &&
        event.target instanceof Node &&
        !picker.contains(event.target)
      ) {
        picker.open = false;
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);
  const [month, setMonth] = useState(() => {
    const d = new Date(
      form.getValues("date")
        ? form.getValues("date") + "T12:00:00"
        : Date.now(),
    );
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [query, setQuery] = useState("");
  const update = (v: string) =>
    form.setValue(kind, v, {
      shouldDirty: true,
      shouldValidate: true,
      shouldTouch: true,
    });
  const error = form.formState.errors[kind]?.message;
  const close = (el: HTMLElement) => {
    const d = el.closest("details");
    if (d) {
      d.open = false;
      d.querySelector("summary")?.focus({ preventScroll: true });
    }
  };
  const label =
    kind === "date"
      ? found
        ? "Date found"
        : "Last seen date"
      : kind === "time"
        ? "Approximate time"
        : "Country";
  const hour = value && kind === "time" ? Number(value.split(":")[0]) : 12;
  const minute = kind === "time" && value ? value.split(":")[1] : "00";
  const setTime = (h: number, m: string) =>
    update(`${String(h).padStart(2, "0")}:${m}`);
  return (
    <div className="field">
      <label id={`${kind}-label`}>
        {label} {kind === "time" && <span>(optional)</span>}
      </label>
      {kind === "time" ? (
        <>
          <div
            className="time-picker"
            role="group"
            aria-labelledby="time-label"
          >
            <select
              aria-label="Hour"
              value={value ? String(hour % 12 || 12) : ""}
              onChange={(e) =>
                setTime(
                  (Number(e.target.value) % 12) + (hour >= 12 ? 12 : 0),
                  minute,
                )
              }
            >
              <option value="" disabled>
                Hour
              </option>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i} value={i + 1}>
                  {String(i + 1).padStart(2, "0")}
                </option>
              ))}
            </select>
            <span>:</span>
            <select
              aria-label="Minute"
              value={value ? minute : ""}
              onChange={(e) => setTime(hour, e.target.value)}
            >
              <option value="" disabled>
                Min
              </option>
              {Array.from({ length: 60 }, (_, i) => (
                <option key={i} value={String(i).padStart(2, "0")}>
                  {String(i).padStart(2, "0")}
                </option>
              ))}
            </select>
            <select
              aria-label="AM or PM"
              value={hour >= 12 ? "PM" : "AM"}
              onChange={(e) =>
                setTime(
                  (hour % 12) + (e.target.value === "PM" ? 12 : 0),
                  minute,
                )
              }
            >
              <option>AM</option>
              <option>PM</option>
            </select>
          </div>
          <div className="picker-hint">
            {found
              ? "Local time where the pet was found."
              : "Local time where your pet was last seen."}
            {value && (
              <button type="button" onClick={() => update("")}>
                Clear
              </button>
            )}
          </div>
        </>
      ) : (
        <details
          ref={pickerRef}
          onBlur={(e) => {
            if (
              e.relatedTarget &&
              !e.currentTarget.contains(e.relatedTarget as Node)
            ) {
              e.currentTarget.open = false;
              setOpen(false);
            }
          }}
          onToggle={(e) => setOpen(e.currentTarget.open)}
          className="picker"
          onKeyDown={(e) => {
            if (e.key === "Escape") close(e.target as HTMLElement);
          }}
        >
          <summary
            aria-labelledby={`${kind}-label ${kind}-value`}
            aria-invalid={!!error}
            aria-describedby={error ? `${kind}-error` : undefined}
          >
            {kind === "date" ? (
              <CalendarDays size={17} />
            ) : selectedCountry ? (
              <CountryFlag code={selectedCountry.code} />
            ) : (
              <Globe2 size={17} />
            )}
            <span id={`${kind}-value`}>
              {value
                ? kind === "date"
                  ? new Date(value + "T12:00:00").toLocaleDateString("en", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : value
                : kind === "date"
                  ? "Choose a date"
                  : "Choose your country"}
            </span>
            <ChevronRight size={15} />
          </summary>
          {open && (
            <div className="picker-popover">
              {kind === "date" ? (
                <>
                  <div className="calendar-nav">
                    <button
                      type="button"
                      aria-label="Previous month"
                      onClick={() =>
                        setMonth(
                          new Date(
                            month.getFullYear(),
                            month.getMonth() - 1,
                            1,
                          ),
                        )
                      }
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <strong>
                      {month.toLocaleDateString("en", {
                        month: "long",
                        year: "numeric",
                      })}
                    </strong>
                    <button
                      type="button"
                      aria-label="Next month"
                      disabled={
                        iso(month).slice(0, 7) >= localDate().slice(0, 7)
                      }
                      onClick={() =>
                        setMonth(
                          new Date(
                            month.getFullYear(),
                            month.getMonth() + 1,
                            1,
                          ),
                        )
                      }
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                  <div className="calendar-grid">
                    {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                      <span key={d}>{d}</span>
                    ))}
                    {Array.from({ length: month.getDay() }, (_, i) => (
                      <span key={"blank" + i} />
                    ))}
                    {Array.from(
                      {
                        length: new Date(
                          month.getFullYear(),
                          month.getMonth() + 1,
                          0,
                        ).getDate(),
                      },
                      (_, i) => {
                        const day = iso(
                          new Date(
                            month.getFullYear(),
                            month.getMonth(),
                            i + 1,
                          ),
                        );
                        return (
                          <button
                            type="button"
                            key={day}
                            aria-label={new Date(
                              day + "T12:00:00",
                            ).toLocaleDateString("en", { dateStyle: "full" })}
                            aria-pressed={value === day}
                            disabled={day > localDate()}
                            className={value === day ? "chosen" : ""}
                            onClick={(e) => {
                              update(day);
                              close(e.currentTarget);
                            }}
                          >
                            {i + 1}
                          </button>
                        );
                      },
                    )}
                  </div>
                  <div className="date-shortcuts">
                    {["Today", "Yesterday"].map((s, i) => (
                      <button
                        type="button"
                        key={s}
                        onClick={(e) => {
                          const d = new Date();
                          d.setDate(d.getDate() - i);
                          update(iso(d));
                          setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
                          close(e.currentTarget);
                        }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="country-search">
                    <Search size={16} />
                    <input
                      aria-label="Search countries"
                      placeholder="Search country"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                  <p className="country-group">
                    {query ? "Search results" : "Frequently selected"}
                  </p>
                  <div className="country-options">
                    {(query
                      ? countries.filter((c) =>
                          `${c.name} ${c.code}`
                            .toLowerCase()
                            .includes(query.toLowerCase().trim()),
                        )
                      : [
                          ...quick.map((code) =>
                            countries.find((c) => c.code === code)!,
                          ),
                          ...countries.filter((c) => !quick.includes(c.code)),
                        ]
                    ).map((c, i) => (
                      <div key={c.code}>
                        {!query && i === quick.length && (
                          <p className="country-group">
                            All countries & territories
                          </p>
                        )}
                        <button
                          type="button"
                          aria-pressed={value === c.name}
                          onClick={(e) => {
                            update(c.name);
                            setQuery("");
                            close(e.currentTarget);
                          }}
                        >
                          <CountryFlag code={c.code} />
                          <span>{c.name}</span>
                          {value === c.name && <Check size={15} />}
                        </button>
                      </div>
                    ))}
                    {query &&
                      !countries.some((c) =>
                        `${c.name} ${c.code}`
                          .toLowerCase()
                          .includes(query.toLowerCase().trim()),
                      ) && (
                        <p className="helper">
                          No matches. Try another country name.
                        </p>
                      )}
                  </div>
                </>
              )}
            </div>
          )}
        </details>
      )}
      {kind === "country" && suggestion && (
        <p className="country-suggestion">
          Device suggestion:{" "}
          <button type="button" onClick={() => update(suggestion.name)}>
            {suggestion.name}
          </button>
          <span>
            {found
              ? "Based on browser settings. Confirm where the pet was found."
              : "Based on browser settings. Confirm where your pet was last seen."}
          </span>
        </p>
      )}
      {error && (
        <small className="error" id={`${kind}-error`} role="alert">
          {error}
        </small>
      )}
    </div>
  );
}
