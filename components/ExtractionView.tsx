import React, { useState } from 'react';
import { Database, Search, Download, Loader2, Table } from 'lucide-react';
import { PDFFile, ExtractionResult } from '../types';
import { extractData } from '../services/geminiService';

interface ExtractionViewProps {
  file: PDFFile;
}

const ExtractionView: React.FC<ExtractionViewProps> = ({ file }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ExtractionResult[]>([]);
  const [loading, setLoading] = useState(false);

  const handleExtract = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResults([]);
    try {
      const data = await extractData(file.data, query);
      setResults(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCSV = () => {
    if (results.length === 0) return;
    const csvContent = "data:text/csv;charset=utf-8," + 
      "Key,Value\n" + 
      results.map(row => `"${row.key}","${row.value}"`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "extraction_results.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="h-full flex flex-col p-8 bg-slate-50 overflow-y-auto">
      <div className="max-w-4xl mx-auto w-full">
        <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Database className="text-indigo-600" size={24} />
                Data Extraction
            </h2>
            <p className="text-slate-500 text-sm mt-1">Transform unstructured PDF text into structured data.</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8">
          <label className="block text-sm font-medium text-slate-700 mb-2">What would you like to extract?</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., 'Invoice number, date, total amount, and vendor name' or 'All email addresses'"
              className="flex-1 rounded-lg border-slate-300 border px-4 py-2.5 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 outline-none text-slate-800"
              onKeyDown={(e) => e.key === 'Enter' && handleExtract()}
            />
            <button
              onClick={handleExtract}
              disabled={!query.trim() || loading}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-medium transition-colors flex items-center gap-2"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
              Extract
            </button>
          </div>
          <div className="mt-3 flex gap-2 text-xs text-slate-500">
            <span className="font-medium">Try:</span>
            <button onClick={() => setQuery("Full Name, Email, Phone Number")} className="hover:text-indigo-600 bg-slate-100 px-2 py-0.5 rounded transition-colors">Contact Info</button>
            <button onClick={() => setQuery("Invoice Date, Invoice Number, Total Amount")} className="hover:text-indigo-600 bg-slate-100 px-2 py-0.5 rounded transition-colors">Invoice Details</button>
            <button onClick={() => setQuery("Key dates and deadlines mentioned")} className="hover:text-indigo-600 bg-slate-100 px-2 py-0.5 rounded transition-colors">Dates</button>
          </div>
        </div>

        {results.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-fade-in">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                <Table size={18} className="text-slate-400" />
                Results
              </h3>
              <button
                onClick={handleDownloadCSV}
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1.5"
              >
                <Download size={16} />
                Export CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-3 w-1/3">Field</th>
                    <th className="px-6 py-3">Extracted Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {results.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-3 font-medium text-slate-700">{item.key}</td>
                      <td className="px-6 py-3 text-slate-600">{String(item.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        {!loading && results.length === 0 && query && (
             <div className="text-center py-12 text-slate-400">
                 <p>No results found. Try adjusting your query.</p>
             </div>
        )}
      </div>
    </div>
  );
};

export default ExtractionView;