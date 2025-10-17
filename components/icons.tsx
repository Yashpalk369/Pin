import React from 'react';

const SVGProps: React.SVGProps<SVGSVGElement> = {
  xmlns: "http://www.w3.org/2000/svg",
  width: "24",
  height: "24",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export const DownloadIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
);

export const XCircleIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>
);

export const LoaderIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
);

export const LinkIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.72"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.72-1.72"/></svg>
);

export const ClipboardIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>
);

export const CheckIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><polyline points="20 6 9 17 4 12"/></svg>
);

export const XIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);

export const PlayIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><polygon points="5 3 19 12 5 21 5 3"/></svg>
);

export const VideoIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg>
);

export const RefreshIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>
);