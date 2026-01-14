/**
 * Unit tests for ResultPanel component
 */

import { render, screen } from '@testing-library/react';
import ResultPanel from '@/components/ResultPanel';

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  CheckCircle: () => <span data-testid="check-icon">Check</span>,
  XCircle: () => <span data-testid="x-icon">X</span>,
  Clock: () => <span data-testid="clock-icon">Clock</span>,
  Database: () => <span data-testid="database-icon">Database</span>,
}));

describe('ResultPanel Component', () => {
  test('renders empty state when no result or error', () => {
    render(<ResultPanel />);
    expect(screen.getByText('Run or submit a query to see results')).toBeInTheDocument();
  });

  test('displays success status with check icon', () => {
    const result = [
      { EmployeeId: 1, FirstName: 'John', LastName: 'Doe' }
    ];

    render(
      <ResultPanel
        result={result}
        status="Accepted"
        runtimeMs={100}
        rowsReturned={1}
      />
    );

    expect(screen.getByText('Accepted')).toBeInTheDocument();
    expect(screen.getByText('100ms')).toBeInTheDocument();
    expect(screen.getByText('1 rows')).toBeInTheDocument();
  });

  test('displays error status with error message', () => {
    render(
      <ResultPanel
        status="Error"
        error="Syntax error in SQL query"
        runtimeMs={50}
      />
    );

    expect(screen.getByText('Error')).toBeInTheDocument();
    expect(screen.getByText('Syntax error in SQL query')).toBeInTheDocument();
  });

  test('displays constraint violations', () => {
    const violations = [
      'Query must use JOIN',
      'Query must not use SELECT *'
    ];

    render(
      <ResultPanel
        status="Wrong"
        constraintViolations={violations}
      />
    );

    expect(screen.getByText('Constraint Violations:')).toBeInTheDocument();
    expect(screen.getByText('Query must use JOIN')).toBeInTheDocument();
    expect(screen.getByText('Query must not use SELECT *')).toBeInTheDocument();
  });

  test('displays result table correctly', () => {
    const result = [
      { EmployeeId: 1, FirstName: 'John', LastName: 'Doe', Salary: 75000 },
      { EmployeeId: 2, FirstName: 'Jane', LastName: 'Smith', Salary: 80000 }
    ];

    render(
      <ResultPanel
        result={result}
        status="Success"
        rowsReturned={2}
      />
    );

    expect(screen.getByText('EmployeeId')).toBeInTheDocument();
    expect(screen.getByText('FirstName')).toBeInTheDocument();
    expect(screen.getByText('John')).toBeInTheDocument();
    expect(screen.getByText('Jane')).toBeInTheDocument();
    expect(screen.getByText('75000')).toBeInTheDocument();
  });

  test('displays NULL values correctly', () => {
    const result = [
      { EmployeeId: 1, ManagerId: null }
    ];

    render(
      <ResultPanel
        result={result}
        status="Success"
      />
    );

    expect(screen.getByText('NULL')).toBeInTheDocument();
  });

  test('displays row count message when truncated', () => {
    const result = Array.from({ length: 10 }, (_, i) => ({ id: i }));
    
    render(
      <ResultPanel
        result={result}
        status="Success"
        rowsReturned={50}
      />
    );

    expect(screen.getByText(/Showing 10 of 50 rows/)).toBeInTheDocument();
  });

  test('displays empty result message', () => {
    render(
      <ResultPanel
        result={[]}
        status="Success"
        rowsReturned={0}
      />
    );

    expect(screen.getByText('Query executed successfully but returned no rows.')).toBeInTheDocument();
  });
});

