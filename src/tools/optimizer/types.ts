export type OutputFormat = 'webp' | 'png' | 'jpeg';

export interface FormatSpec {
  key: OutputFormat;
  label: string;
  mimeType: string;
  extension: string;
}

export const FORMAT_SPECS: Record<OutputFormat, FormatSpec> = {
  webp: {
    key: 'webp',
    label: 'WebP',
    mimeType: 'image/webp',
    extension: 'webp',
  },
  png: {
    key: 'png',
    label: 'PNG',
    mimeType: 'image/png',
    extension: 'png',
  },
  jpeg: {
    key: 'jpeg',
    label: 'JPEG',
    mimeType: 'image/jpeg',
    extension: 'jpg',
  },
};

export interface OptimizerSettings {
  format: OutputFormat;
  quality: number;
}

export interface OptimizedImageItem {
  id: string;
  file: File;
  originalName: string;
  originalSize: number;
  previewUrl: string;
  width: number;
  height: number;
  outputBlob: Blob | null;
  outputSize: number | null;
  outputName: string;
  status: 'processing' | 'done' | 'error';
  error?: string;
}

export const DEFAULT_OPTIMIZER_SETTINGS: OptimizerSettings = {
  format: 'webp',
  quality: 82,
};
