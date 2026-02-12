import React, { useState, useEffect } from 'react';
import { Tag, Save, Wand2, Info, Loader2 } from 'lucide-react';
import { PDFFile, PDFMetadata } from '../types';
import { getPDFMetadata, setPDFMetadata, downloadPDF } from '../services/pdfService';
import { analyzeMetadata } from '../services/geminiService';

interface MetadataViewProps {
  file: PDFFile;
}

const MetadataView: React.FC<MetadataViewProps> = ({ file }) => {
  const [metadata, setMetadata] = useState<PDFMetadata>({});
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  
  useEffect(() => {
    loadMetadata();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  const loadMetadata = async () => {
    try {
      const data = await getPDFMetadata(file.data);
      setMetadata(data);
    } catch (e) {
      console.error("Failed to load metadata", e);
    }
  };

  const handleAIAutoFill = async () => {
    setAiLoading(true);
    try {
      const aiData = await analyzeMetadata(file.data);
      setMetadata(prev => ({
        ...prev,
        title: aiData.title || prev.title,
        subject: aiData.subject || prev.subject,
        keywords: aiData.keywords || prev.keywords,
        author: aiData.author || prev.author
      }));
    } catch (e) {
      alert("AI Analysis failed.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const newPdfData = await setPDFMetadata(file.data, metadata);
      downloadPDF(newPdfData, `tagged-${file.name}`);
    } catch (e) {
      alert("Failed to save metadata");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof PDFMetadata, value: any) => {
    setMetadata(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="h-full flex flex-col p-8 bg-slate-50 overflow-y-auto">
      <div className="max-w-3xl mx-auto w-full">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <Tag className="text-pink-600" size={24} />
              Metadata & Organization
            </h2>
            <p className="text-slate-500 text-sm mt-1">Manage document properties and AI tags.</p>
          </div>
          <button 
            onClick={handleAIAutoFill} 
            disabled={aiLoading}
            className="flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors text-sm font-medium"
          >
            {aiLoading ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
            AI Auto-Tag
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
               <label className="label">Title</label>
               <input 
                 type="text" 
                 className="input-field" 
                 value={metadata.title || ''} 
                 onChange={(e) => handleChange('title', e.target.value)}
                 placeholder="Document Title"
               />
             </div>
             <div>
               <label className="label">Author</label>
               <input 
                 type="text" 
                 className="input-field" 
                 value={metadata.author || ''} 
                 onChange={(e) => handleChange('author', e.target.value)}
                 placeholder="Author Name"
               />
             </div>
          </div>

          <div>
             <label className="label">Subject / Description</label>
             <textarea 
               className="input-field h-24 resize-none" 
               value={metadata.subject || ''} 
               onChange={(e) => handleChange('subject', e.target.value)}
               placeholder="Brief description of the document..."
             />
          </div>

          <div>
             <label className="label">Keywords (Tags)</label>
             <input 
               type="text" 
               className="input-field" 
               value={metadata.keywords?.join(', ') || ''} 
               onChange={(e) => handleChange('keywords', e.target.value.split(',').map(s => s.trim()))}
               placeholder="Separated, by, commas"
             />
             <p className="text-xs text-slate-400 mt-1">Separate tags with commas.</p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs text-slate-500">
             <div className="flex justify-between">
                <span>Created:</span>
                <span className="font-medium">{metadata.creationDate ? new Date(metadata.creationDate).toLocaleDateString() : 'Unknown'}</span>
             </div>
             <div className="flex justify-between">
                <span>Modified:</span>
                <span className="font-medium">{metadata.modificationDate ? new Date(metadata.modificationDate).toLocaleDateString() : 'Unknown'}</span>
             </div>
             <div className="flex justify-between">
                <span>Producer:</span>
                <span className="font-medium truncate max-w-[150px]">{metadata.producer || 'Unknown'}</span>
             </div>
             <div className="flex justify-between">
                <span>Page Count:</span>
                <span className="font-medium">{metadata.pageCount || '-'}</span>
             </div>
          </div>

          <div className="pt-6">
             <button 
                onClick={handleSave} 
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-70"
             >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                Save & Download Metadata
             </button>
          </div>
        </div>
      </div>
      <style>{`
        .label {
            display: block;
            font-size: 0.875rem;
            font-weight: 500;
            color: #475569;
            margin-bottom: 0.5rem;
        }
        .input-field {
            width: 100%;
            padding: 0.625rem 0.875rem;
            border-radius: 0.5rem;
            border: 1px solid #cbd5e1;
            color: #1e293b;
            font-size: 0.875rem;
            outline: none;
            transition: all 0.2s;
        }
        .input-field:focus {
            border-color: #6366f1;
            box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }
      `}</style>
    </div>
  );
};

export default MetadataView;