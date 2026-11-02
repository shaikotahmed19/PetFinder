import { ArrowUpRight } from "lucide-react";

export default function FeedbackLink({
  className = "",
}: {
  className?: string;
}) {
  return (
    <a
      className={`feedback-link ${className}`.trim()}
      href="https://tally.so/r/xVrlX9"
      target="_blank"
      rel="noopener noreferrer"
      title="Open the feedback form on Tally in a new tab"
    >
      Give feedback <ArrowUpRight size={14} aria-hidden="true" />
    </a>
  );
}
