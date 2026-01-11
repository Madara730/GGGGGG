export interface FileAttachment {
  name: string;
  type: string;
  data: string; // Base64
  lastModified: number;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  image_url: string;
  content_description: string;
  files: FileAttachment[];
  progress: number;
  tag: string;
}

export type ViewMode = 'dashboard' | 'detail';

export interface AdminState {
  isAdmin: boolean;
  isModalOpen: boolean;
}