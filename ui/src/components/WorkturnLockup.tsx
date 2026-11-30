import type { SVGProps } from "react";

interface WorkturnLockupProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  decorative?: boolean;
  title?: string;
}

export function WorkturnLockup({
  decorative = false,
  title = "Workturn",
  className,
  ...rest
}: WorkturnLockupProps) {
  return (
    <svg
      {...rest}
      className={className}
      viewBox="0 0 154 32"
      fill="currentColor"
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : title}
      focusable="false"
    >
      <rect x="1" y="4" width="24" height="24" rx="7" fill="currentColor" opacity="0.12" />
      <path
        d="M6.5 10.25 10.5 21l2.5-7.1 2.5 7.1 4-10.75"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x="34"
        y="23"
        fill="currentColor"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize="19"
        fontWeight="650"
        letterSpacing="-0.6"
      >
        Workturn
      </text>
    </svg>
  );
}
