import React, { useState } from 'react';
import { Settings, RotateCw, Scissors, Lock, FilePlus, Loader2, Eye, EyeOff, CheckCircle, AlertCircle, Trash2, FileText, ArrowUp, ArrowDown } from 'lucide-react';
import { PDFFile } from '../types';
import { rotatePDF, splitPDF, protectPDF, downloadPDF, mergePDFs } from '../services/pdfService';

interface ManipulationViewProps {
  file: PDFFile;
}

const ManipulationView: React.FC<ManipulationViewProps> = ({ file }) => {
  const [activeTab, setActiveTab] = useState<'rotate' | 'split' | 'protect' | 'merge'>('rotate');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Rotate State
  const [rotationAngle, setRotationAngle] = useState(90);

  // Split State
  const [splitRange, setSplitRange] = useState({ start: 1, end: 1 });

  // Protect State
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Merge State
  const [mergeFiles, setMergeFiles] = useState<File[]>([]);

  const clearStatus = () => {
    setError(null);
    setSuccess(null);
  };

  const handleRotate = async () => {
    setLoading(true);
    clearStatus();
    try {
      const newPdfData = await rotatePDF(file.data, rotationAngle);
      downloadPDF(newPdfData, `rotated-${file.name}`);
      setSuccess("PDF rotated and downloaded successfully.");
    } catch (e) {
      setError("Error rotating PDF. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSplit = async () => {
    setLoading(true);
    clearStatus();
    try {
      const newPdfData = await splitPDF(file.data, splitRange.start, splitRange.end);
      downloadPDF(newPdfData, `split-${splitRange.start}-${splitRange.end}-${file.name}`);
      setSuccess("Pages extracted and downloaded successfully.");
    } catch (e) {
      setError("Error splitting PDF. Please check page ranges.");
    } finally {
      setLoading(false);
    }
  };

  const handleProtect = async () => {
    setLoading(true);
    clearStatus();
    try {
      const newPdfData = await protectPDF(file.data, password);
      downloadPDF(newPdfData, `protected-${file.name}`);
      setSuccess("PDF encrypted and downloaded successfully.");
      setPassword(''); // Clear sensitive data
    } catch (e) {
      setError("Error protecting PDF. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleMergeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      // Filter for PDFs only
      const newFiles = Array.from(e.target.files).filter((f: any) => f.type === 'application/pdf');
      if (newFiles.length > 0) {
        setMergeFiles(prev => [...prev, ...newFiles]);
        clearStatus();
      } else {
        setError("Only PDF files are supported.");
      }
      // Reset input to allow re-selecting same files if needed
      e.target.value = '';
    }
  };

  const removeMergeFile = (index: number) => {
    setMergeFiles(prev => prev.filter((_, i) => i !== index));
    clearStatus();
  };

  const moveFile = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === mergeFiles.length - 1)) return;
    
    setMergeFiles(prev => {
      const newFiles = [...prev];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      [newFiles[index], newFiles[targetIndex]] = [newFiles[targetIndex], newFiles[index]];
      return newFiles;
    });
    clearStatus();
  };

  const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleMerge = async () => {
    if (mergeFiles.length === 0) return;
    setLoading(true);
    clearStatus();
    try {
      // Read all files
      const filesPromises = mergeFiles.map(readFileAsBase64);
      const additionalPdfs = await Promise.all(filesPromises);
      
      // Combine base PDF with uploaded PDFs
      const allPdfs = [file.data, ...additionalPdfs];
      
      const newPdfData = await mergePDFs(allPdfs);
      downloadPDF(newPdfData, `merged-${file.name}`);
      setSuccess(`Successfully merged ${allPdfs.length} files.`);
      setMergeFiles([]);
    } catch (e) {
      setError("Error merging PDFs.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const TabButton = ({ id, icon: Icon, label }: any) => (
    <button
      onClick={() => { setActiveTab(id); clearStatus(); }}
      className={`
        flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors border-b-2 outline-none
        ${activeTab === id 
          ? 'border-blue-600 text-blue-600' 
          : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
        }
      `}
    >
      <Icon size={16} />
      {label}
    </button>
  );

  return (
    <div className="h-full flex flex-col p-8 bg-slate-50 overflow-y-auto">
      <div className="max-w-3xl mx-auto w-full">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Settings className="text-slate-600" size={24} />
            Manipulation Suite
          </h2>
          <p className="text-slate-500 text-sm mt-1">Modify your document structure securely.</p>
        </div>

        {error && (
            <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-2 text-sm animate-fade-in border border-red-100">
                <AlertCircle size={16} />
                {error}
            </div>
        )}

        {success && (
            <div className="mb-4 p-4 bg-emerald-50 text-emerald-700 rounded-lg flex items-center gap-2 text-sm animate-fade-in border border-emerald-100">
                <CheckCircle size={16} />
                {success}
            </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="flex border-b border-slate-200 overflow-x-auto">
            <TabButton id="rotate" icon={RotateCw} label="Rotate" />
            <TabButton id="split" icon={Scissors} label="Split" />
            <TabButton id="merge" icon={FilePlus} label="Merge" />
            <TabButton id="protect" icon={Lock} label="Protect" />
          </div>

          <div className="p-8 min-h-[300px]">
            {activeTab === 'rotate' && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-slate-800">Rotate Pages</h3>
                <p className="text-slate-500 text-sm">Select rotation angle (clockwise) for all pages.</p>
                <div className="flex gap-4">
                  {[90, 180, 270].map(angle => (
                    <button
                      key={angle}
                      onClick={() => setRotationAngle(angle)}
                      className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                        rotationAngle === angle 
                          ? 'bg-blue-50 border-blue-500 text-blue-700' 
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {angle}°
                    </button>
                  ))}
                </div>
                <div className="pt-4 border-t border-slate-100">
                  <button onClick={handleRotate} disabled={loading} className="btn-primary">
                    {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                    {loading ? 'Processing...' : 'Apply & Download'}
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'split' && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-slate-800">Split Document</h3>
                <p className="text-slate-500 text-sm">Extract a specific range of pages into a new PDF.</p>
                <div className="flex items-center gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">From Page</label>
                    <input 
                      type="number" min="1" 
                      value={splitRange.start}
                      onChange={(e) => setSplitRange({...splitRange, start: parseInt(e.target.value) || 1})}
                      className="w-24 px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all" 
                    />
                  </div>
                  <span className="mt-5 text-slate-400">-</span>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">To Page</label>
                    <input 
                      type="number" min="1" 
                      value={splitRange.end}
                      onChange={(e) => setSplitRange({...splitRange, end: parseInt(e.target.value) || 1})}
                      className="w-24 px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all" 
                    />
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-100">
                  <button onClick={handleSplit} disabled={loading} className="btn-primary">
                    {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                    {loading ? 'Processing...' : 'Extract Pages'}
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'merge' && (
              <div className="space-y-6">
                 <h3 className="text-lg font-medium text-slate-800">Merge PDFs</h3>
                 <p className="text-slate-500 text-sm">
                    Combine multiple PDF files. Files will be appended to <b>{file.name}</b> in the order shown below.
                 </p>
                 
                 <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:bg-slate-50 transition-colors">
                    <input 
                        type="file" 
                        accept=".pdf" 
                        multiple 
                        onChange={handleMergeUpload} 
                        className="hidden" 
                        id="merge-upload" 
                    />
                    <label htmlFor="merge-upload" className="cursor-pointer flex flex-col items-center">
                        <FilePlus className="text-slate-400 mb-2" size={32} />
                        <span className="text-sm text-slate-600 font-medium">Click to select PDF files</span>
                        <span className="text-xs text-slate-400 mt-1">Select one or multiple files</span>
                    </label>
                 </div>

                 {mergeFiles.length > 0 && (
                     <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                         {/* Base File - Always First */}
                         <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-3">
                             <FileText size={16} className="text-blue-600" />
                             <span className="text-sm text-slate-800 font-medium flex-1 truncate">{file.name} (Base)</span>
                             <span className="text-xs text-slate-400 px-2">First</span>
                         </div>
                         
                         {/* Added Files */}
                         {mergeFiles.map((f, idx) => (
                             <div key={idx} className="p-3 bg-white border border-slate-200 rounded-lg flex items-center gap-3 animate-fade-in group hover:shadow-sm transition-all">
                                 <FileText size={16} className="text-slate-400" />
                                 <span className="text-sm text-slate-700 flex-1 truncate">{f.name}</span>
                                 
                                 <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button 
                                        onClick={() => moveFile(idx, 'up')}
                                        disabled={idx === 0}
                                        className="p-1 text-slate-400 hover:text-blue-600 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
                                        title="Move Up"
                                    >
                                        <ArrowUp size={14} />
                                    </button>
                                    <button 
                                        onClick={() => moveFile(idx, 'down')}
                                        disabled={idx === mergeFiles.length - 1}
                                        className="p-1 text-slate-400 hover:text-blue-600 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
                                        title="Move Down"
                                    >
                                        <ArrowDown size={14} />
                                    </button>
                                    <div className="w-px h-4 bg-slate-200 mx-1"></div>
                                    <button 
                                        onClick={() => removeMergeFile(idx)}
                                        className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                                        title="Remove file"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                 </div>
                             </div>
                         ))}
                     </div>
                 )}

                 <div className="pt-4 border-t border-slate-100">
                  <button onClick={handleMerge} disabled={mergeFiles.length === 0 || loading} className="btn-primary">
                    {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                    {loading ? 'Merging...' : `Merge ${mergeFiles.length + 1} Files & Download`}
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'protect' && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-slate-800">Password Protection</h3>
                <p className="text-slate-500 text-sm">Encrypt your PDF with a password. This will require the password to open the file.</p>
                <div>
                   <label className="block text-xs font-medium text-slate-500 mb-1">Set Password</label>
                   <div className="relative max-w-sm">
                       <input 
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter strong password"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all pr-10"
                       />
                       <button
                         type="button"
                         onClick={() => setShowPassword(!showPassword)}
                         className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                         tabIndex={-1}
                       >
                         {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                       </button>
                   </div>
                </div>
                <div className="pt-4 border-t border-slate-100">
                  <button onClick={handleProtect} disabled={!password || loading} className="btn-primary">
                    {loading ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
                    {loading ? 'Encrypting...' : 'Protect & Download'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <style>{`
        .btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background-color: #2563eb;
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          font-weight: 500;
          font-size: 0.875rem;
          transition-property: background-color;
          transition-duration: 200ms;
        }
        .btn-primary:hover {
          background-color: #1d4ed8;
        }
        .btn-primary:disabled {
          background-color: #93c5fd;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
};

export default ManipulationView;