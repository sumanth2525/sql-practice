'use client';

import { useState } from 'react';
import { BookOpen, Lightbulb, HelpCircle, CheckCircle, XCircle } from 'lucide-react';

export default function QuestionPanel({ question, hint, explanation, onGetHint, onShowExplanation }) {
  const [activeTab, setActiveTab] = useState('question');

  if (!question) {
    return (
      <div className="p-6 text-gray-400">
        Select a question to get started
      </div>
    );
  }

  const tabs = [
    { id: 'question', label: 'Question', icon: BookOpen },
    { id: 'hint', label: 'Hint', icon: Lightbulb },
    { id: 'explanation', label: 'Explanation', icon: HelpCircle }
  ];

  return (
    <div className="flex flex-col h-full bg-gray-800 text-white">
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-bold">{question.Title || 'SQL Practice Question'}</h2>
          <div className="flex gap-2">
            <span className={`px-2 py-1 text-xs rounded ${
              question.Difficulty === 'Basics' ? 'bg-green-600' :
              question.Difficulty === 'Intermediate' ? 'bg-yellow-600' :
              'bg-red-600'
            }`}>
              {question.Difficulty}
            </span>
            <span className="px-2 py-1 text-xs bg-blue-600 rounded">
              {question.Topic}
            </span>
          </div>
        </div>
      </div>

      <div className="flex border-b border-gray-700">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id === 'hint' && !hint && onGetHint) {
                  onGetHint();
                }
              }}
              className={`flex items-center gap-2 px-4 py-2 border-b-2 transition ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-400 hover:text-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'question' && (
          <div className="space-y-4">
            <div className="prose prose-invert max-w-none">
              <p className="text-gray-300 whitespace-pre-wrap">{question.Prompt}</p>
            </div>

            {question.StarterCode && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold mb-2 text-gray-400">Starter Code:</h3>
                <pre className="bg-gray-900 p-3 rounded text-sm overflow-x-auto">
                  <code>{question.StarterCode}</code>
                </pre>
              </div>
            )}

            {question.SchemaContext && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold mb-2 text-gray-400">Schema:</h3>
                <div className="bg-gray-900 p-3 rounded text-sm">
                  <pre className="whitespace-pre-wrap">
                    {(() => {
                      try {
                        const parsed = typeof question.SchemaContext === 'string' 
                          ? JSON.parse(question.SchemaContext) 
                          : question.SchemaContext;
                        return JSON.stringify(parsed, null, 2);
                      } catch (e) {
                        return question.SchemaContext;
                      }
                    })()}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'hint' && (
          <div className="text-gray-300">
            {hint ? (
              <p className="whitespace-pre-wrap">{hint}</p>
            ) : (
              <div className="text-center py-8">
                <Lightbulb className="w-12 h-12 mx-auto mb-4 text-yellow-500" />
                <p>Click to get a hint!</p>
                {onGetHint && (
                  <button
                    onClick={onGetHint}
                    className="mt-4 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded transition"
                  >
                    Show Hint
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'explanation' && (
          <div className="text-gray-300">
            {explanation ? (
              <div>
                <h3 className="font-semibold mb-2">Solution Explanation:</h3>
                <p className="whitespace-pre-wrap mb-4">{question.Explanation || explanation}</p>
                
                {question.ReferenceQuery && (
                  <div className="mt-4">
                    <h3 className="font-semibold mb-2">Reference Solution:</h3>
                    <pre className="bg-gray-900 p-3 rounded text-sm overflow-x-auto">
                      <code>{question.ReferenceQuery}</code>
                    </pre>
                  </div>
                )}

                {question.CommonMistakes && (
                  <div className="mt-4">
                    <h3 className="font-semibold mb-2">Common Mistakes:</h3>
                    <p className="whitespace-pre-wrap">{question.CommonMistakes}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <HelpCircle className="w-12 h-12 mx-auto mb-4 text-blue-500" />
                <p>Submit your query and click "Explain" to see an explanation!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

