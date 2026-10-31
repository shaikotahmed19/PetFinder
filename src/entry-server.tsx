import { renderToString } from "react-dom/server";
import App from "./App";
import { pages, siteOrigin, structuredData } from "./features/seo";
import type { View } from "./features/navigation";
export { pages, siteOrigin, structuredData };
export function render(view: View) {
  return renderToString(<App initialView={view} />);
}
