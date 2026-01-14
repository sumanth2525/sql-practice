'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Play, Send, RotateCcw, Sparkles } from 'lucide-react';

// Dynamically import Monaco Editor (client-side only)
const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

export default function SqlEditor({ 
  questionId, 
  starterCode = '', 
  onRun, 
  onSubmit, 
  onExplain,
  isLoading = false 
}) {
  const defaultCode = '-- Write your SQL query here\nSELECT * FROM Practice.Employees;';
  const [code, setCode] = useState(starterCode || defaultCode);
  const [showExplain, setShowExplain] = useState(false);

  // Update code when starterCode prop changes
  useEffect(() => {
    if (starterCode) {
      setCode(starterCode);
    } else {
      setCode(defaultCode);
    }
  }, [starterCode, questionId]);

  const handleRun = () => {
    if (onRun) {
      onRun(code);
    }
  };

  const handleSubmit = () => {
    if (onSubmit) {
      onSubmit(code);
    }
  };

  const handleReset = () => {
    setCode(starterCode || defaultCode);
  };

  const handleFormat = () => {
    // Simple SQL formatting (can be enhanced)
    const formatted = code
      .replace(/\bSELECT\b/gi, '\nSELECT')
      .replace(/\bFROM\b/gi, '\nFROM')
      .replace(/\bWHERE\b/gi, '\nWHERE')
      .replace(/\bJOIN\b/gi, '\nJOIN')
      .replace(/\bGROUP BY\b/gi, '\nGROUP BY')
      .replace(/\bORDER BY\b/gi, '\nORDER BY')
      .trim();
    setCode(formatted);
  };

  const handleExplain = async () => {
    if (onExplain) {
      setShowExplain(true);
      await onExplain(code);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 text-white">
      <div className="flex items-center justify-between p-3 border-b border-gray-700 bg-gray-800">
        <h3 className="font-semibold text-sm">SQL Editor</h3>
        <div className="flex gap-2">
          <button
            onClick={handleFormat}
            className="px-3 py-1 text-xs bg-gray-700 hover:bg-gray-600 rounded transition"
            title="Format SQL"
          >
            Format
          </button>
          <button
            onClick={handleReset}
            className="px-3 py-1 text-xs bg-gray-700 hover:bg-gray-600 rounded transition"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4 inline" />
          </button>
        </div>
      </div>

      <div className="flex-1 relative">
        <MonacoEditor
          height="100%"
          language="sql"
          theme="vs-dark"
          value={code}
          onChange={(value) => setCode(value || '')}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            wordWrap: 'on',
            automaticLayout: true,
            scrollBeyondLastLine: false,
            tabSize: 2
          }}
        />
      </div>

      <div className="p-3 border-t border-gray-700 bg-gray-800 flex gap-2">
        <button
          onClick={handleRun}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded transition"
        >
          <Play className="w-4 h-4" />
          Run
        </button>
        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded transition"
        >
          <Send className="w-4 h-4" />
          Submit
        </button>
        <button
          onClick={handleExplain}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded transition"
        >
          <Sparkles className="w-4 h-4" />
          Explain
        </button>
      </div>
    </div>
  );
}

