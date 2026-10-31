const flags = import.meta.glob<string>(
  "/node_modules/flag-icons/flags/4x3/*.svg",
  { eager: true, query: "?url", import: "default" },
);
export default function CountryFlag({ code }: { code: string }) {
  const src =
    flags[`/node_modules/flag-icons/flags/4x3/${code.toLowerCase()}.svg`];
  return src ? (
    <img
      className="country-flag"
      src={src}
      width={22}
      height={16}
      alt=""
      loading="lazy"
      decoding="async"
    />
  ) : (
    <span className="country-flag" aria-hidden="true">
      {code}
    </span>
  );
}
