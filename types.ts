
export type GenerationMode = 'upload' | 'url';

// FIX: Add BrandKit type definition for BrandKitManager component.
export type BrandKit = {
  enabled: boolean;
  logo: string | null;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
  };
};
