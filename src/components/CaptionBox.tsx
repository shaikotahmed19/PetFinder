import { useLayoutEffect, useRef } from "react";
export default function CaptionBox({ value }: { value: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const resize = () => {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight + 2}px`;
    };
    resize();
    let width = el.getBoundingClientRect().width;
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            const next = el.getBoundingClientRect().width;
            if (next !== width) {
              width = next;
              resize();
            }
          });
    observer?.observe(el);
    window.addEventListener("resize", resize);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [value]);
  return (
    <textarea
      ref={ref}
      className="caption-box"
      readOnly
      rows={12}
      value={value}
    />
  );
}
