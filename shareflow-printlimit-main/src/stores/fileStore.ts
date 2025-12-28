import { create } from 'zustand';
import { FileData, AdminUser } from '@/types/file';

interface FileState {
  files: FileData[];
  admins: AdminUser[];
  uploadFile: (file: File, message: string, maxPrints: number, expiryDays?: number) => Promise<string>;
  printFile: (fileId: string) => boolean;
  deleteFile: (fileId: string) => void;
  extendExpiry: (fileId: string, days: number) => void;
  cleanupExpiredFiles: () => number;
  addAdmin: (username: string) => void;
  removeAdmin: (adminId: string) => void;
}

// Demo data
const demoFiles: FileData[] = [
  {
    id: '1',
    fileName: 'contract-2024.pdf',
    message: 'Important contract document',
    maxPrints: 3,
    printCount: 1,
    uploadDate: new Date('2024-01-15'),
    expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    fileSize: 245760,
    mimeType: 'application/pdf'
  },
  {
    id: '2', 
    fileName: 'presentation.pptx',
    message: 'Q4 results presentation',
    maxPrints: 5,
    printCount: 5,
    uploadDate: new Date('2024-01-10'),
    expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
    fileSize: 1048576,
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  }
];

const demoAdmins: AdminUser[] = [
  {
    id: '1',
    username: 'admin',
    createdAt: new Date('2024-01-01'),
    lastLogin: new Date()
  }
];

export const useFileStore = create<FileState>((set, get) => ({
  files: demoFiles,
  admins: demoAdmins,
  
  uploadFile: async (file: File, message: string, maxPrints: number, expiryDays: number = 30) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + expiryDays);
    
    const newFile: FileData = {
      id: Date.now().toString(),
      fileName: file.name,
      message: message || undefined,
      maxPrints,
      printCount: 0,
      uploadDate: new Date(),
      expiryDate,
      fileSize: file.size,
      mimeType: file.type
    };
    
    set(state => ({
      files: [...state.files, newFile]
    }));
    
    return newFile.id;
  },
  
  printFile: (fileId: string) => {
    const files = get().files;
    const file = files.find(f => f.id === fileId);
    
    if (!file || file.printCount >= file.maxPrints) {
      return false;
    }
    
    set(state => ({
      files: state.files.map(f =>
        f.id === fileId 
          ? { ...f, printCount: f.printCount + 1 }
          : f
      )
    }));
    
    return true;
  },
  
  deleteFile: (fileId: string) => {
    set(state => ({
      files: state.files.filter(f => f.id !== fileId)
    }));
  },
  
  extendExpiry: (fileId: string, days: number) => {
    set(state => ({
      files: state.files.map(f => {
        if (f.id === fileId) {
          const newExpiryDate = new Date();
          newExpiryDate.setDate(newExpiryDate.getDate() + days);
          return { ...f, expiryDate: newExpiryDate };
        }
        return f;
      })
    }));
  },
  
  cleanupExpiredFiles: () => {
    const now = new Date();
    let deletedCount = 0;
    
    set(state => {
      const expiredFiles = state.files.filter(f => f.expiryDate <= now);
      deletedCount = expiredFiles.length;
      
      return {
        files: state.files.filter(f => f.expiryDate > now)
      };
    });
    
    return deletedCount;
  },
  
  addAdmin: (username: string) => {
    const newAdmin: AdminUser = {
      id: Date.now().toString(),
      username,
      createdAt: new Date()
    };
    
    set(state => ({
      admins: [...state.admins, newAdmin]
    }));
  },
  
  removeAdmin: (adminId: string) => {
    set(state => ({
      admins: state.admins.filter(a => a.id !== adminId)
    }));
  },
}));