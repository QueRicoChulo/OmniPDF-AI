import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import FileUpload from './components/FileUpload';
import ChatInterface from './components/ChatInterface';
import SummaryView from './components/SummaryView';
import QuizView from './components/QuizView';
import ExtractionView from './components/ExtractionView';
import ManipulationView from './components/ManipulationView';
import MetadataView from './components/MetadataView';
import { ToolType, PDFFile } from './types';
import { Layers, Wrench, Tags } from 'lucide-react';

const App: React.FC = () => {
  const [currentTool, setCurrentTool] = useState<ToolType>(ToolType.DASHBOARD);
  const [file, setFile] = useState<PDFFile | null>(null);

  const handleFileSelect = (selectedFile: PDFFile) => {
    setFile(selectedFile);
    setCurrentTool(ToolType.CHAT); // Auto-switch to chat on upload
  };

  const handleClearFile = () => {
    setFile(null);
    setCurrentTool(ToolType.DASHBOARD);
  };

  const renderContent = () => {
    if (!file) {
      return (
        <div className="h-full flex flex-col items-center justify-center p-6 bg-slate-50">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
              Your Intelligent <span className="text-blue-600">PDF Assistant</span>
            </h1>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              Unlock the power of Gemini AI to analyze, summarize, and extract data from your documents in seconds.
            </p>
          </div>
          <FileUpload onFileSelect={handleFileSelect} />
        </div>
      );
    }

    switch (currentTool) {
      case ToolType.DASHBOARD:
        return (
            <div className="h-full flex flex-col p-8 bg-slate-50 overflow-y-auto">
                <div className="max-w-5xl mx-auto w-full">
                    <h2 className="text-2xl font-bold text-slate-800 mb-6">Dashboard</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                         {/* Dashboard Cards for Quick Navigation */}
                         <div onClick={() => setCurrentTool(ToolType.CHAT)} className="group bg-white p-6 rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-md cursor-pointer transition-all">
                             <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-4 group-hover:scale-110 transition-transform">
                                <Layers size={24} />
                             </div>
                             <h3 className="font-semibold text-lg text-slate-800 mb-2">Chat with PDF</h3>
                             <p className="text-slate-500 text-sm">Have a conversation with your document to find answers instantly.</p>
                         </div>
                         <div onClick={() => setCurrentTool(ToolType.SUMMARIZE)} className="group bg-white p-6 rounded-xl border border-slate-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all">
                             <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 mb-4 group-hover:scale-110 transition-transform">
                                <Layers size={24} />
                             </div>
                             <h3 className="font-semibold text-lg text-slate-800 mb-2">Summarizer</h3>
                             <p className="text-slate-500 text-sm">Get concise executive summaries and bullet points.</p>
                         </div>
                         <div onClick={() => setCurrentTool(ToolType.QUIZ)} className="group bg-white p-6 rounded-xl border border-slate-200 hover:border-orange-400 hover:shadow-md cursor-pointer transition-all">
                             <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600 mb-4 group-hover:scale-110 transition-transform">
                                <Layers size={24} />
                             </div>
                             <h3 className="font-semibold text-lg text-slate-800 mb-2">Study Quiz</h3>
                             <p className="text-slate-500 text-sm">Generate practice questions to test your knowledge.</p>
                         </div>
                         <div onClick={() => setCurrentTool(ToolType.EXTRACTION)} className="group bg-white p-6 rounded-xl border border-slate-200 hover:border-indigo-400 hover:shadow-md cursor-pointer transition-all">
                             <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 mb-4 group-hover:scale-110 transition-transform">
                                <Layers size={24} />
                             </div>
                             <h3 className="font-semibold text-lg text-slate-800 mb-2">Extract Data</h3>
                             <p className="text-slate-500 text-sm">Pull specific data points into a structured CSV table.</p>
                         </div>
                         <div onClick={() => setCurrentTool(ToolType.MANIPULATE)} className="group bg-white p-6 rounded-xl border border-slate-200 hover:border-slate-400 hover:shadow-md cursor-pointer transition-all">
                             <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center text-slate-600 mb-4 group-hover:scale-110 transition-transform">
                                <Wrench size={24} />
                             </div>
                             <h3 className="font-semibold text-lg text-slate-800 mb-2">PDF Tools</h3>
                             <p className="text-slate-500 text-sm">Rotate, Split, Merge, and Password Protect your files.</p>
                         </div>
                         <div onClick={() => setCurrentTool(ToolType.METADATA)} className="group bg-white p-6 rounded-xl border border-slate-200 hover:border-pink-400 hover:shadow-md cursor-pointer transition-all">
                             <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center text-pink-600 mb-4 group-hover:scale-110 transition-transform">
                                <Tags size={24} />
                             </div>
                             <h3 className="font-semibold text-lg text-slate-800 mb-2">Metadata & Tags</h3>
                             <p className="text-slate-500 text-sm">View, edit, and AI-generate metadata tags.</p>
                         </div>
                    </div>
                    
                    {/* PDF Preview Section */}
                    <div className="mt-10">
                        <h3 className="text-lg font-semibold text-slate-800 mb-4">Current Document</h3>
                        <div className="bg-slate-200 rounded-xl overflow-hidden h-[500px] border border-slate-300">
                             <iframe 
                                src={file.previewUrl} 
                                className="w-full h-full" 
                                title="PDF Preview"
                             />
                        </div>
                    </div>
                </div>
            </div>
        );
      case ToolType.CHAT:
        return <ChatInterface file={file} />;
      case ToolType.SUMMARIZE:
        return <SummaryView file={file} />;
      case ToolType.QUIZ:
        return <QuizView file={file} />;
      case ToolType.EXTRACTION:
        return <ExtractionView file={file} />;
      case ToolType.MANIPULATE:
        return <ManipulationView file={file} />;
      case ToolType.METADATA:
        return <MetadataView file={file} />;
      default:
        return <div>Tool not implemented</div>;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar 
        currentTool={currentTool} 
        onSelectTool={setCurrentTool} 
        currentFile={file}
        onClearFile={handleClearFile}
      />
      <main className="flex-1 overflow-hidden relative">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;