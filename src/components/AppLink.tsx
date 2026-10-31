import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { pages } from "../features/seo";
import type { View } from "../features/navigation";
type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  view: View;
  navigate: (view: View) => void;
};
export default function AppLink({ view, navigate, children, ...props }: Props) {
  function click(e: MouseEvent<HTMLAnchorElement>) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    e.preventDefault();
    navigate(view);
  }
  return (
    <a {...props} href={pages[view].path} onClick={click}>
      {children}
    </a>
  );
}
