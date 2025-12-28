export interface FileData {
  id: string;
  fileName: string;
  message?: string;
  maxPrints: number;
  printCount: number;
  uploadDate: Date;
  expiryDate: Date;
  fileSize: number;
  mimeType: string;
}

export interface AdminUser {
  id: string;
  username: string;
  createdAt: Date;
  lastLogin?: Date;
}