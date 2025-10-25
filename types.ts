export interface ImageFile {
  base64: string;
  mimeType: string;
  name: string;
}

export interface VideoFile {
  url: string;
  mimeType: string;
  name: string;
  file: File;
}

export type AppTab = 'image' | 'video';