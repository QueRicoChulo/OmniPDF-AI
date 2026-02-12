import React from 'react';
import { 
  LayoutDashboard, 
  MessageSquareText, 
  FileText, 
  GraduationCap, 
  Database, 
  Settings,
  XCircle,
  File,
  Tags,
  Wrench
} from 'lucide-react';
import { ToolType, PDFFile } from '../types';

interface SidebarProps {
  currentTool: ToolType;
  onSelectTool: (tool: ToolType) => void;
  currentFile: PDFFile | null;
  onClearFile: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  currentTool, 
  onSelectTool, 
  currentFile, 
  onClearFile 
}) => {
  
  const navItems = [
    { type: ToolType.DASHBOARD, icon: LayoutDashboard, label: 'Dashboard' },
    { type: ToolType.CHAT, icon: MessageSquareText, label: 'Chat with PDF' },
    { type: ToolType.SUMMARIZE, icon: FileText, label: 'Summarizer' },
    { type: ToolType.QUIZ, icon: GraduationCap, label: 'Study Quiz' },
    { type: ToolType.EXTRACTION, icon: Database, label: 'Extract Data' },
    { type: ToolType.MANIPULATE, icon: Wrench, label: 'PDF Tools' },
    { type: ToolType.METADATA, icon: Tags, label: 'Metadata & Tags' },
  ];

  return (
    <div className="w-64 bg-slate-900 text-slate-300 h-full flex flex-col flex-shrink-0 shadow-xl border-r border-slate-800">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <span className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-sm">AI</span>
          OmniPDF
        </h1>
      </div>

      {currentFile && (
        <div className="px-4 mb-6">
          <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 overflow-hidden">
                <File className="w-4 h-4 text-blue-400 flex-shrink-0" />
                <span className="text-xs font-medium text-slate-200 truncate" title={currentFile.name}>
                  {currentFile.name}
                </span>
              </div>
              <button 
                onClick={onClearFile}
                className="text-slate-500 hover:text-red-400 transition-colors"
                title="Remove file"
              >
                <XCircle size={14} />
              </button>
            </div>
            <div className="mt-1 text-[10px] text-slate-500">
              {(currentFile.size / 1024 / 1024).toFixed(2)} MB
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <button
            key={item.type}
            onClick={() => onSelectTool(item.type)}
            disabled={!currentFile && item.type !== ToolType.DASHBOARD}
            className={`
              w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
              ${currentTool === item.type 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                : 'hover:bg-slate-800 text-slate-400 hover:text-white'
              }
              ${(!currentFile && item.type !== ToolType.DASHBOARD) ? 'opacity-40 cursor-not-allowed' : ''}
            `}
          >
            <item.icon size={18} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button className="flex items-center gap-3 px-3 py-2 text-sm text-slate-500 hover:text-slate-300 w-full transition-colors">
          <Settings size={18} />
          Settings
        </button>
      </div>
    </div>
  );
};

export default Sidebar;