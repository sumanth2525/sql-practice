'use client';

import { useState, useEffect } from 'react';
import SqlEditor from '@/components/SqlEditor';
import QuestionPanel from '@/components/QuestionPanel';
import ResultPanel from '@/components/ResultPanel';
import { questionsApi, usersApi } from '@/lib/api';

export default function Home() {
  const [question, setQuestion] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState(null);
  const [runtimeMs, setRuntimeMs] = useState(null);
  const [rowsReturned, setRowsReturned] = useState(null);
  const [error, setError] = useState(null);
  const [constraintViolations, setConstraintViolations] = useState([]);
  const [hint, setHint] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [userId, setUserId] = useState(null);
  const [user, setUser] = useState(null);
  const [track, setTrack] = useState('basics');

  const loadQuestions = async () => {
    try {
      const response = await questionsApi.getAll({ difficulty: track === 'basics' ? 'Basics' : track === 'advanced' ? 'Advanced' : 'Intermediate' });
      if (response.data.success) {
        setQuestions(response.data.data);
        if (response.data.data.length > 0) {
          loadQuestion(response.data.data[0].QuestionId);
        }
      }
    } catch (err) {
      console.error('Failed to load questions:', err);
    }
  };

  useEffect(() => {
    // Initialize user
    const initUser = async () => {
      try {
        const email = localStorage.getItem('userEmail') || `user_${Date.now()}@example.com`;
        const name = localStorage.getItem('userName') || 'Practice User';
        const response = await usersApi.create(email, name);
        if (response.data.success) {
          setUser(response.data.data);
          setUserId(response.data.data.UserId);
          localStorage.setItem('userEmail', response.data.data.Email);
          localStorage.setItem('userName', response.data.data.Name);
          localStorage.setItem('userId', response.data.data.UserId);
        }
      } catch (err) {
        console.error('Failed to initialize user:', err);
      }
    };

    initUser();
    loadQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track]);

  const loadQuestion = async (questionId) => {
    try {
      setIsLoading(true);
      const response = await questionsApi.getById(questionId);
      if (response.data.success) {
        setQuestion(response.data.data);
        setResult(null);
        setStatus(null);
        setError(null);
        setHint(null);
        setExplanation(null);
      }
    } catch (err) {
      console.error('Failed to load question:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRun = async (query) => {
    if (!question) return;

    try {
      setIsLoading(true);
      setError(null);
      const response = await questionsApi.run(question.QuestionId, query);
      
      if (response.data.success) {
        setResult(response.data.data);
        setRowsReturned(response.data.rowsReturned);
        setRuntimeMs(response.data.runtimeMs);
        setStatus('Success');
      } else {
        setError(response.data.error);
        setStatus(response.data.status);
        setResult(null);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to execute query');
      setStatus('Error');
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (query) => {
    if (!question || !userId) return;

    try {
      setIsLoading(true);
      setError(null);
      setConstraintViolations([]);
      const response = await questionsApi.submit(question.QuestionId, query, userId);
      
      if (response.data.success) {
        setResult(response.data.data);
        setRowsReturned(response.data.rowsReturned);
        setRuntimeMs(response.data.runtimeMs);
        setStatus('Accepted');
        setConstraintViolations([]);
      } else {
        setStatus(response.data.status);
        setError(response.data.comparison?.differences || response.data.error);
        setConstraintViolations(response.data.constraintViolations || []);
        if (response.data.data) {
          setResult(response.data.data);
          setRowsReturned(response.data.rowsReturned);
          setRuntimeMs(response.data.runtimeMs);
        }
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit query');
      setStatus('Error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetHint = async () => {
    if (!question) return;

    try {
      const response = await questionsApi.getHint(question.QuestionId);
      if (response.data.success) {
        setHint(response.data.hint);
      }
    } catch (err) {
      console.error('Failed to get hint:', err);
    }
  };

  const handleExplain = async (query) => {
    if (!question) return;

    try {
      const response = await questionsApi.explain(question.QuestionId, query);
      if (response.data.success) {
        setExplanation(response.data.explanation);
      }
    } catch (err) {
      console.error('Failed to explain query:', err);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">SQL Practice</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setTrack('basics')}
              className={`px-4 py-2 rounded transition ${
                track === 'basics' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              Basics
            </button>
            <button
              onClick={() => setTrack('intermediate')}
              className={`px-4 py-2 rounded transition ${
                track === 'intermediate' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              Intermediate
            </button>
            <button
              onClick={() => setTrack('advanced')}
              className={`px-4 py-2 rounded transition ${
                track === 'advanced' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              Advanced
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Question */}
        <div className="w-1/2 border-r border-gray-700 overflow-hidden">
          <QuestionPanel
            question={question}
            hint={hint}
            explanation={explanation}
            onGetHint={handleGetHint}
          />
        </div>

        {/* Right Panel - Editor and Results */}
        <div className="w-1/2 flex flex-col">
          {/* Editor */}
          <div className="h-1/2 border-b border-gray-700">
            <SqlEditor
              questionId={question?.QuestionId}
              starterCode={question?.StarterCode}
              onRun={handleRun}
              onSubmit={handleSubmit}
              onExplain={handleExplain}
              isLoading={isLoading}
            />
          </div>

          {/* Results */}
          <div className="h-1/2">
            <ResultPanel
              result={result}
              status={status}
              runtimeMs={runtimeMs}
              rowsReturned={rowsReturned}
              error={error}
              constraintViolations={constraintViolations}
            />
          </div>
        </div>
      </div>

      {/* Question List Sidebar (optional - can be toggled) */}
      {questions.length > 0 && (
        <div className="absolute bottom-4 left-4 bg-gray-800 border border-gray-700 rounded p-2 max-h-40 overflow-y-auto">
          <div className="text-xs text-gray-400 mb-2">Questions:</div>
          <div className="flex gap-2 flex-wrap">
            {questions.map((q) => (
              <button
                key={q.QuestionId}
                onClick={() => loadQuestion(q.QuestionId)}
                className={`px-2 py-1 text-xs rounded transition ${
                  question?.QuestionId === q.QuestionId
                    ? 'bg-blue-600'
                    : 'bg-gray-700 hover:bg-gray-600'
                }`}
              >
                {q.Title || `Q${q.QuestionId}`}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

