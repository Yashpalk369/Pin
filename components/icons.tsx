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

export const UploadCloudIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/></svg>
);

export const LinkIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.72"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.72-1.72"/></svg>
);

export const PinIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M21.2 21.2 12 12M4.8 4.8 12 12"/><path d="m12 12 7.2 7.2"/><path d="m12 12-7.2-7.2"/></svg>
);

export const LightbulbIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>
);

export const InfoIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
);

export const XIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);

export const LoaderIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
);

export const DownloadIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
);

export const SparklesIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>
);

export const XCircleIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>
);

export const KeyIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 8.5 7 7"/></svg>
);

export const CheckCircleIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
);

export const EditIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
);

export const WandIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M15 4V2"/><path d="M15 16v-2"/><path d="M8 9h2"/><path d="M20 9h2"/><path d="M17.8 11.8 19 13"/><path d="M15 9a3 3 0 0 0-3 3"/><path d="M12 12v1.5"/><path d="M4.2 7.8 3 9"/><path d="M7 16.5 5.5 18"/><path d="M12.5 22 11 20.5"/><path d="M20 16.5 18.5 18"/><path d="M18 22h2v-2"/><path d="M6 22H4v-2"/></svg>
);

export const ImageIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
);

export const TypeIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" x2="15" y1="20" y2="20"/><line x1="12" x2="12" y1="4" y2="20"/></svg>
);

export const RotateCcwIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
);

export const HeadingIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M6 12h12"/><path d="M6 4v16"/><path d="M18 4v16"/></svg>
);

export const GlobeIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
);

export const SlashIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
);

export const ClipboardIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>
);

export const CheckIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><polyline points="20 6 9 17 4 12"/></svg>
);

export const ChevronDownIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="m6 9 6 6 6-6"/></svg>
);

export const SlidersIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><path d="M2 14h4"/><path d="M10 8h4"/><path d="M18 16h4"/></svg>
);

export const RectangleHorizontalIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><rect width="20" height="12" x="2" y="6" rx="2"/></svg>
);

export const EyeIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
);

export const TimerIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><line x1="10" x2="14" y1="2" y2="2" /><line x1="12" x2="12" y1="14" y2="18" /><path d="M19 13a7 7 0 1 0-10.4 6" /></svg>
);

export const PaletteIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="10.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.5-2.451 5.5-5.5S17.5 2 12 2z"/></svg>
);

export const HeartHandshakeIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M12 5 9.04 7.96a2.1 2.1 0 0 0 0 2.97L12 13.88l2.96-2.95a2.1 2.1 0 0 0 0-2.97L12 5Z"/></svg>
);

export const ImagePlusIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg {...SVGProps} className={className}><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7"/><line x1="16" x2="22" y1="5" y2="5"/><line x1="19" x2="19" y1="2" y2="8"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
);
