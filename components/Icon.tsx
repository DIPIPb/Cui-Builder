"use client";

import type { CSSProperties, ReactNode } from "react";

export type IconName =
  | "align"
  | "box"
  | "brand"
  | "chevron-down"
  | "chevron-right"
  | "code"
  | "copy"
  | "download"
  | "crosshair"
  | "eye"
  | "eye-off"
  | "file"
  | "folder"
  | "grip"
  | "help"
  | "layers"
  | "layout"
  | "minus"
  | "panel-left"
  | "panel-right"
  | "plus"
  | "pointer"
  | "refresh"
  | "save"
  | "settings"
  | "square"
  | "trash"
  | "type"
  | "upload"
  | "zoom-in"
  | "zoom-out"
  | "check"
  | "x"
  | "edit"
  | "arrow-up"
  | "arrow-down";

export function Icon({
  name,
  size = 16,
  strokeWidth = 1.8,
  className,
  style,
}: {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const stroke = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  const paths: Record<IconName, ReactNode> = {
    align: <path {...stroke} d="M5 5h14M5 9h10M5 13h14M5 17h8" />,
    box: (
      <>
        <rect {...stroke} x="4" y="5" width="16" height="14" rx="2" />
        <path {...stroke} d="M8 5V3h8v2M8 10h8M8 14h5" />
      </>
    ),
    brand: (
      <>
        <path {...stroke} d="M12 3 19 7v10l-7 4-7-4V7l7-4Z" />
        <path {...stroke} d="m8 10 4-2 4 2v4l-4 2-4-2v-4ZM12 8v8M8 10l8 4" />
      </>
    ),
    "chevron-down": <path {...stroke} d="m6 9 6 6 6-6" />,
    "chevron-right": <path {...stroke} d="m9 6 6 6-6 6" />,
    code: <path {...stroke} d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
    copy: (
      <>
        <rect {...stroke} x="8" y="8" width="11" height="11" rx="2" />
        <path {...stroke} d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
      </>
    ),
    download: (
      <>
        <path {...stroke} d="M12 3v12" />
        <path {...stroke} d="m6 11 6 6 6-6" />
        <path {...stroke} d="M4 21h16" />
      </>
    ),
    crosshair: (
      <>
        <circle {...stroke} cx="12" cy="12" r="7" />
        <circle {...stroke} cx="12" cy="12" r="2" />
        <path {...stroke} d="M12 2v3M12 19v3M2 12h3M19 12h3" />
      </>
    ),
    eye: (
      <>
        <path {...stroke} d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z" />
        <circle {...stroke} cx="12" cy="12" r="2.5" />
      </>
    ),
    "eye-off": (
      <>
        <path {...stroke} d="M3 3l18 18" />
        <path {...stroke} d="M10.6 5.2A9.7 9.7 0 0 1 12 5c6.3 0 9.5 6 9.5 6a13.8 13.8 0 0 1-3.1 3.9M6.6 6.6C4 8.3 2.5 11 2.5 11s3.2 6 9.5 6c1.2 0 2.2-.2 3.1-.5" />
        <path {...stroke} d="M9.9 10.1a2.5 2.5 0 0 0 3.5 3.5" />
      </>
    ),
    file: (
      <>
        <path {...stroke} d="M6 3h8l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        <path {...stroke} d="M14 3v5h5M8 13h8M8 17h5" />
      </>
    ),
    folder: (
      <>
        <path {...stroke} d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
        <path {...stroke} d="M3 10h18" />
      </>
    ),
    grip: (
      <>
        <circle fill="currentColor" cx="8" cy="7" r="1" />
        <circle fill="currentColor" cx="16" cy="7" r="1" />
        <circle fill="currentColor" cx="8" cy="12" r="1" />
        <circle fill="currentColor" cx="16" cy="12" r="1" />
        <circle fill="currentColor" cx="8" cy="17" r="1" />
        <circle fill="currentColor" cx="16" cy="17" r="1" />
      </>
    ),
    help: (
      <>
        <circle {...stroke} cx="12" cy="12" r="9" />
        <path {...stroke} d="M9.7 9a2.4 2.4 0 1 1 4.1 1.7c-1.2 1.1-1.8 1.5-1.8 3M12 17h.01" />
      </>
    ),
    layers: (
      <>
        <path {...stroke} d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path {...stroke} d="m4 12 8 4.5 8-4.5M4 16l8 5 8-5" />
      </>
    ),
    layout: (
      <>
        <rect {...stroke} x="4" y="4" width="16" height="16" rx="2" />
        <path {...stroke} d="M4 9h16M9 9v11M14 13h3M14 17h3" />
      </>
    ),
    minus: <path {...stroke} d="M5 12h14" />,
    "panel-left": (
      <>
        <rect {...stroke} x="4" y="4" width="16" height="16" rx="2" />
        <path {...stroke} d="M9 4v16M13 9h4M13 12h4M13 15h3" />
      </>
    ),
    "panel-right": (
      <>
        <rect {...stroke} x="4" y="4" width="16" height="16" rx="2" />
        <path {...stroke} d="M15 4v16M7 9h4M7 12h4M7 15h3" />
      </>
    ),
    plus: <path {...stroke} d="M12 5v14M5 12h14" />,
    pointer: (
      <>
        <path {...stroke} d="m5 3 5.7 17 2.3-6 6-2.3L5 3Z" />
        <path {...stroke} d="m13 14 4 4" />
      </>
    ),
    refresh: (
      <path {...stroke} d="M20 11a8 8 0 0 0-14.5-4L3 10M3 5v5h5M4 13a8 8 0 0 0 14.5 4L21 14M21 19v-5h-5" />
    ),
    save: (
      <>
        <path {...stroke} d="M5 3h12l3 3v15H4V4a1 1 0 0 1 1-1Z" />
        <path {...stroke} d="M8 3v6h7V3M8 21v-7h8v7" />
      </>
    ),
    settings: (
      <>
        <circle {...stroke} cx="12" cy="12" r="3" />
        <path
          {...stroke}
          d="m19.4 15 .1.1-1.8 3.1-.2-.1a2 2 0 0 0-2.8 1.2v.2h-3.6v-.2a2 2 0 0 0-2.8-1.2l-.2.1-1.8-3.1.1-.1a2 2 0 0 0-1-3.5h-.2V7.9h.2a2 2 0 0 0 1-3.5l-.1-.1 1.8-3.1.2.1a2 2 0 0 0 2.8-1.2V0h3.6v.2a2 2 0 0 0 2.8 1.2l.2-.1 1.8 3.1-.1.1a2 2 0 0 0 1 3.5h.2v3.6h-.2a2 2 0 0 0-1 3.4Z"
          transform="translate(0 2)"
        />
      </>
    ),
    square: <rect {...stroke} x="5" y="5" width="14" height="14" rx="2" />,
    trash: (
      <path
        {...stroke}
        d="M4 7h16M10 11v5M14 11v5M6 7l1 13h10l1-13M9 7V4h6v3"
      />
    ),
    type: <path {...stroke} d="M5 5h14M12 5v14M8 19h8" />,
    upload: (
      <>
        <path {...stroke} d="M12 21V9" />
        <path {...stroke} d="m6 13 6-6 6 6" />
        <path {...stroke} d="M4 21h16" />
      </>
    ),
    "zoom-in": (
      <>
        <circle {...stroke} cx="10.5" cy="10.5" r="6.5" />
        <path {...stroke} d="m16 16 4.5 4.5M10.5 7.5v6M7.5 10.5h6" />
      </>
    ),
    "zoom-out": (
      <>
        <circle {...stroke} cx="10.5" cy="10.5" r="6.5" />
        <path {...stroke} d="m16 16 4.5 4.5M7.5 10.5h6" />
      </>
    ),
    check: <path {...stroke} d="m5 12 5 5 9-10" />,
    x: <path {...stroke} d="M6 6l12 12M18 6 6 18" />,
    edit: (
      <>
        <path {...stroke} d="M12 20h9" />
        <path {...stroke} d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </>
    ),
    "arrow-up": <path {...stroke} d="M12 19V5M6 11l6-6 6 6" />,
    "arrow-down": <path {...stroke} d="M12 5v14M6 13l6 6 6-6" />,
  };

  return (
    <svg aria-hidden="true" className={className} fill="none" height={size} style={style} viewBox="0 0 24 24" width={size}>
      {paths[name]}
    </svg>
  );
}
