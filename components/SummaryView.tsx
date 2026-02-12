import React, { useState, useEffect } from 'react';
import { FileText, Copy, Check, RefreshCw, Loader2, Sparkles } from 'lucide-react';
import { PDFFile } from '../types';
import { summarizePDF } from '../services/geminiService';
import ReactMarkdown from 'react-markdown'; // Note: Assuming standard markdown rendering support or simple text

interface SummaryViewProps {
  file: PDFFile;
}

const SummaryView: React.FC<SummaryViewProps> = ({ file }) => {
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Auto-generate summary on mount if not exists
    if (!summary) {
      handleGenerateSummary();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  const handleGenerateSummary = async () => {
    setLoading(true);
    try {
      const result = await summarizePDF(file.data);
      setSummary(result);
    } catch (error) {
      setSummary("Failed to generate summary. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (summary) {
      navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="h-full flex flex-col p-8 overflow-y-auto bg-slate-50">
      <div className="max-w-4xl mx-auto w-full space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <Sparkles className="text-purple-600" size={24} />
              Document Summary
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              AI-generated overview of <span className="font-medium text-slate-700">{file.name}</span>
            </p>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={handleGenerateSummary}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
              Regenerate
            </button>
            <button
              onClick={copyToClipboard}
              disabled={!summary || loading}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-sm"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 min-h-[400px] p-8 relative">
          {loading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 space-y-4">
              <Loader2 size={48} className="animate-spin text-blue-500" />
              <p className="text-sm font-medium animate-pulse">Analyzing document structure...</p>
            </div>
          ) : (
            <div className="prose prose-slate max-w-none prose-headings:font-semibold prose-a:text-blue-600 prose-sm md:prose-base">
                {/* 
                  In a real implementation, use a markdown renderer. 
                  For this demo, we'll display text with whitespace preservation. 
                */}
                {summary ? (
                    <div className="whitespace-pre-wrap leading-relaxed">
                        {summary.split('\n').map((line, i) => {
                            // Simple basic parsing for better visuals without a markdown lib
                            if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold mb-4 mt-2">{line.replace('# ', '')}</h1>
                            if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-semibold mb-3 mt-6 pb-2 border-b border-slate-100">{line.replace('## ', '')}</h2>
                            if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 my-1">{line.replace(/[-*] /, '')}</li>
                            return <p key={i} className="mb-2">{line}</p>
                        })}
                    </div>
                ) : (
                    <div className="text-center text-slate-400 mt-20">
                        <FileText size={48} className="mx-auto mb-4 opacity-20" />
                        <p>No summary generated yet.</p>
                    </div>
                )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SummaryView;