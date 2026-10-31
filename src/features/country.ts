import { getTimezone, getCountry } from "countries-and-timezones";
export function detectCountry(
  timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone,
  languages: readonly string[] = typeof navigator === "undefined"
    ? []
    : navigator.languages,
) {
  const regions = languages.flatMap((language) => {
    try {
      const region = new Intl.Locale(language).region;
      return region && getCountry(region) ? [region] : [];
    } catch {
      return [];
    }
  });
  const zoneCountries = getTimezone(timeZone)?.countries ?? [];
  const code =
    zoneCountries.length === 1
      ? zoneCountries[0]
      : (regions.find((region) =>
          zoneCountries.includes(region as (typeof zoneCountries)[number]),
        ) ?? (zoneCountries.length === 0 ? regions[0] : undefined));
  if (!code) return null;
  return {
    code,
    name:
      new Intl.DisplayNames(["en"], { type: "region" }).of(code) ||
      getCountry(code)!.name,
  };
}
