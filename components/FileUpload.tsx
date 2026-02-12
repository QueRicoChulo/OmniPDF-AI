import React, { useCallback, useState } from 'react';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import { PDFFile } from '../types';

interface FileUploadProps {
  onFileSelect: (file: PDFFile) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFile = (file: File) => {
    setError(null);
    if (file.type !== 'application/pdf') {
      setError("Please upload a valid PDF file.");
      return;
    }

    if (file.size > 20 * 1024 * 1024) { // 20MB limit for browser performance
      setError("File size is too large. Please upload a PDF smaller than 20MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64Data = result.split(',')[1];
      const previewUrl = URL.createObjectURL(file);
      
      onFileSelect({
        name: file.name,
        type: file.type,
        size: file.size,
        data: base64Data,
        previewUrl
      });
    };
    reader.onerror = () => setError("Failed to read file.");
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto mt-10">
      <div 
        className={`
          relative border-2 border-dashed rounded-xl p-10 text-center transition-all duration-300
          ${isDragging 
            ? 'border-blue-500 bg-blue-50 scale-[1.02]' 
            : 'border-slate-300 hover:border-slate-400 bg-white shadow-sm'
          }
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="p-4 bg-blue-100 rounded-full text-blue-600">
            {isDragging ? <FileText size={40} /> : <Upload size={40} />}
          </div>
          
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-slate-800">
              {isDragging ? 'Drop your PDF here' : 'Upload your PDF document'}
            </h3>
            <p className="text-sm text-slate-500 max-w-xs mx-auto">
              Drag and drop your file here, or click to browse. Supports PDF up to 20MB.
            </p>
          </div>

          <label className="cursor-pointer">
            <span className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 shadow-md">
              Browse Files
            </span>
            <input 
              type="file" 
              className="hidden" 
              accept=".pdf" 
              onChange={handleInputChange} 
            />
          </label>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-2 text-sm animate-fade-in">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {/* Feature Highlights Mini */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-12 text-center px-4">
        <div className="p-4 rounded-lg bg-white/50 border border-slate-100 shadow-sm">
          <div className="font-semibold text-slate-800">Chat & Ask</div>
          <p className="text-xs text-slate-500 mt-1">Instant answers from your docs</p>
        </div>
        <div className="p-4 rounded-lg bg-white/50 border border-slate-100 shadow-sm">
          <div className="font-semibold text-slate-800">Smart Summaries</div>
          <p className="text-xs text-slate-500 mt-1">Get key insights in seconds</p>
        </div>
        <div className="p-4 rounded-lg bg-white/50 border border-slate-100 shadow-sm">
          <div className="font-semibold text-slate-800">Data Extraction</div>
          <p className="text-xs text-slate-500 mt-1">Convert PDFs to structured data</p>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;