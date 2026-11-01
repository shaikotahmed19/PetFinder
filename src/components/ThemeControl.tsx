import { Moon, Sun, SunMoon, Monitor, Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTheme, type ThemePreference } from "../features/theme";
const choices = [
  {
    value: "system",
    label: "System",
    hint: "Follow your device",
    Icon: Monitor,
  },
  { value: "light", label: "Light", hint: "Warm and bright", Icon: Sun },
  { value: "dark", label: "Dark", hint: "Easy on the eyes", Icon: Moon },
] as const;
export default function ThemeControl() {
  const { preference, choose } = useTheme();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const dismiss = (e: PointerEvent) => {
      if (e.target instanceof Node && !root.current?.contains(e.target))
        setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);
  function select(value: ThemePreference) {
    choose(value);
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  return (
    <div
      className="theme-control"
      ref={root}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          trigger.current?.focus({ preventScroll: true });
        }
      }}
    >
      <button
        ref={trigger}
        className="theme-trigger appearance-toggle"
        type="button"
        aria-label={`Appearance: ${preference}. Change theme`}
        aria-expanded={open}
        aria-controls="theme-options"
        title="Change theme: System, Light or Dark"
        onClick={() => setOpen((v) => !v)}
      >
        <SunMoon size={20} aria-hidden="true" />
        <span>Theme</span>
        <ChevronDown size={12} aria-hidden="true" />
      </button>
      {open && (
        <div
          className="theme-menu"
          id="theme-options"
          role="group"
          aria-label="Color theme"
        >
          <p>APPEARANCE</p>
          {choices.map(({ value, label, hint, Icon }) => (
            <button
              type="button"
              key={value}
              aria-pressed={preference === value}
              onClick={() => select(value)}
            >
              <Icon size={18} />
              <span>
                <strong>{label}</strong>
                <small>{hint}</small>
              </span>
              {preference === value && <Check size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
