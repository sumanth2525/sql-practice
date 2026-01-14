'use client';

import { CheckCircle, XCircle, Clock, Database } from 'lucide-react';

export default function ResultPanel({ result, status, runtimeMs, rowsReturned, error, constraintViolations }) {
  if (!result && !error && !status) {
    return (
      <div className="p-6 text-gray-400 text-center">
        <Database className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>Run or submit a query to see results</p>
      </div>
    );
  }

  const getStatusIcon = () => {
    if (status === 'Accepted') {
      return <CheckCircle className="w-6 h-6 text-green-500" />;
    } else if (status === 'Wrong' || status === 'Error' || status === 'Blocked' || status === 'Timeout') {
      return <XCircle className="w-6 h-6 text-red-500" />;
    }
    return null;
  };

  const getStatusColor = () => {
    if (status === 'Accepted') return 'text-green-400';
    if (status === 'Wrong') return 'text-yellow-400';
    if (status === 'Error' || status === 'Blocked' || status === 'Timeout') return 'text-red-400';
    return 'text-blue-400';
  };

  return (
    <div className="flex flex-col h-full bg-gray-800 text-white">
      <div className="p-4 border-b border-gray-700 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {getStatusIcon()}
          <span className={`font-semibold ${getStatusColor()}`}>
            {status || 'Ready'}
          </span>
        </div>
        {runtimeMs !== undefined && (
          <div className="flex items-center gap-4 text-sm text-gray-400">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {runtimeMs}ms
            </div>
            {rowsReturned !== undefined && (
              <div className="flex items-center gap-1">
                <Database className="w-4 h-4" />
                {rowsReturned} rows
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-auto p-4">
        {error && (
          <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded text-red-300">
            <p className="font-semibold mb-1">Error:</p>
            <p className="text-sm">{error}</p>
          </div>
        )}

        {constraintViolations && constraintViolations.length > 0 && (
          <div className="mb-4 p-3 bg-yellow-900/30 border border-yellow-700 rounded text-yellow-300">
            <p className="font-semibold mb-1">Constraint Violations:</p>
            <ul className="list-disc list-inside text-sm space-y-1">
              {constraintViolations.map((violation, idx) => (
                <li key={idx}>{violation}</li>
              ))}
            </ul>
          </div>
        )}

        {result && result.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse border border-gray-700">
              <thead>
                <tr className="bg-gray-900">
                  {Object.keys(result[0]).map((key) => (
                    <th
                      key={key}
                      className="border border-gray-700 px-4 py-2 text-left text-sm font-semibold"
                    >
                      {key}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.map((row, idx) => (
                  <tr key={idx} className="hover:bg-gray-700/50">
                    {Object.keys(result[0]).map((key) => (
                      <td
                        key={key}
                        className="border border-gray-700 px-4 py-2 text-sm"
                      >
                        {row[key] !== null && row[key] !== undefined
                          ? String(row[key])
                          : 'NULL'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {rowsReturned && rowsReturned > result.length && (
              <p className="mt-2 text-sm text-gray-400 text-center">
                Showing {result.length} of {rowsReturned} rows
              </p>
            )}
          </div>
        ) : result && result.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <p>Query executed successfully but returned no rows.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

