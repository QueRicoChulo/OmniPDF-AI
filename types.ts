export enum ToolType {
  DASHBOARD = 'DASHBOARD',
  CHAT = 'CHAT',
  SUMMARIZE = 'SUMMARIZE',
  QUIZ = 'QUIZ',
  EXTRACTION = 'EXTRACTION',
  MANIPULATE = 'MANIPULATE',
  METADATA = 'METADATA'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface PDFFile {
  name: string;
  type: string;
  size: number;
  data: string; // Base64 string without prefix
  previewUrl: string; // Blob URL for display
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface ExtractionResult {
  key: string;
  value: string | number | boolean;
}

export interface PDFMetadata {
  title?: string;
  author?: string;
  subject?: string;
  keywords?: string[];
  creator?: string;
  producer?: string;
  creationDate?: Date;
  modificationDate?: Date;
  pageCount?: number;
}