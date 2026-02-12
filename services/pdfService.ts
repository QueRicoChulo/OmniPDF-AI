import { PDFDocument } from 'pdf-lib';
import { PDFMetadata } from '../types';

// Helper to convert Base64 to Uint8Array
const base64ToUint8Array = (base64: string): Uint8Array => {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

// Helper to convert Uint8Array to Base64
const uint8ArrayToBase64 = (bytes: Uint8Array): string => {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
};

export const rotatePDF = async (pdfBase64: string, rotation: number): Promise<string> => {
  const pdfDoc = await PDFDocument.load(base64ToUint8Array(pdfBase64));
  const pages = pdfDoc.getPages();
  
  pages.forEach(page => {
    const currentRotation = page.getRotation().angle;
    // Manual rotation object construction to avoid 'degrees' import issues
    page.setRotation({ type: 'Rotation', angle: currentRotation + rotation });
  });

  const pdfBytes = await pdfDoc.save();
  return uint8ArrayToBase64(pdfBytes);
};

export const splitPDF = async (pdfBase64: string, startPage: number, endPage: number): Promise<string> => {
  // startPage and endPage are 1-based indices
  const pdfDoc = await PDFDocument.load(base64ToUint8Array(pdfBase64));
  const newPdf = await PDFDocument.create();
  
  // Validate indices
  const pageCount = pdfDoc.getPageCount();
  const start = Math.max(0, startPage - 1);
  const end = Math.min(pageCount - 1, endPage - 1);
  
  if (start > end) throw new Error("Invalid page range");

  const pageIndices = [];
  for (let i = start; i <= end; i++) {
    pageIndices.push(i);
  }

  const copiedPages = await newPdf.copyPages(pdfDoc, pageIndices);
  copiedPages.forEach(page => newPdf.addPage(page));

  const pdfBytes = await newPdf.save();
  return uint8ArrayToBase64(pdfBytes);
};

export const mergePDFs = async (basePdfs: string[]): Promise<string> => {
  const mergedPdf = await PDFDocument.create();

  for (const pdfBase64 of basePdfs) {
    const pdf = await PDFDocument.load(base64ToUint8Array(pdfBase64));
    const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }

  const pdfBytes = await mergedPdf.save();
  return uint8ArrayToBase64(pdfBytes);
};

export const protectPDF = async (pdfBase64: string, password: string): Promise<string> => {
  const pdfDoc = await PDFDocument.load(base64ToUint8Array(pdfBase64));
  const pdfBytes = await pdfDoc.save({
    userPassword: password,
    ownerPassword: password, // Simple implementation sets both
  });
  return uint8ArrayToBase64(pdfBytes);
};

export const getPDFMetadata = async (pdfBase64: string): Promise<PDFMetadata> => {
  const pdfDoc = await PDFDocument.load(base64ToUint8Array(pdfBase64));
  
  return {
    title: pdfDoc.getTitle(),
    author: pdfDoc.getAuthor(),
    subject: pdfDoc.getSubject(),
    keywords: pdfDoc.getKeywords() ? pdfDoc.getKeywords()?.split(' ') : [],
    creator: pdfDoc.getCreator(),
    producer: pdfDoc.getProducer(),
    creationDate: pdfDoc.getCreationDate(),
    modificationDate: pdfDoc.getModificationDate(),
    pageCount: pdfDoc.getPageCount()
  };
};

export const setPDFMetadata = async (pdfBase64: string, metadata: PDFMetadata): Promise<string> => {
  const pdfDoc = await PDFDocument.load(base64ToUint8Array(pdfBase64));
  
  if (metadata.title !== undefined) pdfDoc.setTitle(metadata.title);
  if (metadata.author !== undefined) pdfDoc.setAuthor(metadata.author);
  if (metadata.subject !== undefined) pdfDoc.setSubject(metadata.subject);
  if (metadata.keywords !== undefined) pdfDoc.setKeywords(metadata.keywords);
  if (metadata.creator !== undefined) pdfDoc.setCreator(metadata.creator);
  if (metadata.producer !== undefined) pdfDoc.setProducer(metadata.producer);
  if (metadata.creationDate !== undefined) pdfDoc.setCreationDate(metadata.creationDate);
  if (metadata.modificationDate !== undefined) pdfDoc.setModificationDate(metadata.modificationDate);

  const pdfBytes = await pdfDoc.save();
  return uint8ArrayToBase64(pdfBytes);
};

export const downloadPDF = (base64: string, filename: string) => {
  const link = document.createElement('a');
  link.href = `data:application/pdf;base64,${base64}`;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};