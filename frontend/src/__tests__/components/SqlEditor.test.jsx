/**
 * Unit tests for SqlEditor component
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SqlEditor from '@/components/SqlEditor';

// Mock next/dynamic
jest.mock('next/dynamic', () => {
  return function MockDynamic(importFunc) {
    const MockComponent = ({ value, onChange, ...props }) => {
      return (
        <textarea
          data-testid="monaco-editor"
          value={value}
          onChange={(e) => onChange && onChange(e.target.value)}
          {...props}
        />
      );
    };
    MockComponent.displayName = 'MonacoEditor';
    return MockComponent;
  };
});

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Play: () => <span data-testid="play-icon">Play</span>,
  Send: () => <span data-testid="send-icon">Send</span>,
  RotateCcw: () => <span data-testid="reset-icon">Reset</span>,
  Sparkles: () => <span data-testid="sparkles-icon">Explain</span>,
}));

describe('SqlEditor Component', () => {
  const mockOnRun = jest.fn();
  const mockOnSubmit = jest.fn();
  const mockOnExplain = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders SQL editor with default code', () => {
    render(
      <SqlEditor
        onRun={mockOnRun}
        onSubmit={mockOnSubmit}
        onExplain={mockOnExplain}
      />
    );

    const editor = screen.getByTestId('monaco-editor');
    expect(editor).toBeInTheDocument();
    expect(editor.value).toContain('SELECT * FROM Practice.Employees');
  });

  test('renders with starter code', () => {
    const starterCode = 'SELECT * FROM Practice.Departments;';
    render(
      <SqlEditor
        starterCode={starterCode}
        onRun={mockOnRun}
        onSubmit={mockOnSubmit}
        onExplain={mockOnExplain}
      />
    );

    const editor = screen.getByTestId('monaco-editor');
    expect(editor.value).toContain('Practice.Departments');
  });

  test('calls onRun when Run button is clicked', () => {
    render(
      <SqlEditor
        onRun={mockOnRun}
        onSubmit={mockOnSubmit}
        onExplain={mockOnExplain}
      />
    );

    const runButton = screen.getByText('Run');
    fireEvent.click(runButton);

    expect(mockOnRun).toHaveBeenCalledTimes(1);
  });

  test('calls onSubmit when Submit button is clicked', () => {
    render(
      <SqlEditor
        onRun={mockOnRun}
        onSubmit={mockOnSubmit}
        onExplain={mockOnExplain}
      />
    );

    const submitButton = screen.getByText('Submit');
    fireEvent.click(submitButton);

    expect(mockOnSubmit).toHaveBeenCalledTimes(1);
  });

  test('calls onExplain when Explain button is clicked', async () => {
    render(
      <SqlEditor
        onRun={mockOnRun}
        onSubmit={mockOnSubmit}
        onExplain={mockOnExplain}
      />
    );

    const explainButton = screen.getByText('Explain');
    fireEvent.click(explainButton);

    await waitFor(() => {
      expect(mockOnExplain).toHaveBeenCalledTimes(1);
    });
  });

  test('disables buttons when isLoading is true', () => {
    render(
      <SqlEditor
        onRun={mockOnRun}
        onSubmit={mockOnSubmit}
        onExplain={mockOnExplain}
        isLoading={true}
      />
    );

    const runButton = screen.getByText('Run');
    const submitButton = screen.getByText('Submit');
    const explainButton = screen.getByText('Explain');

    expect(runButton).toBeDisabled();
    expect(submitButton).toBeDisabled();
    expect(explainButton).toBeDisabled();
  });

  test('resets code when Reset button is clicked', () => {
    const starterCode = 'SELECT * FROM Practice.Departments;';
    render(
      <SqlEditor
        starterCode={starterCode}
        onRun={mockOnRun}
        onSubmit={mockOnSubmit}
        onExplain={mockOnExplain}
      />
    );

    const editor = screen.getByTestId('monaco-editor');
    fireEvent.change(editor, { target: { value: 'SELECT * FROM Practice.Sales;' } });

    const resetButton = screen.getByTitle('Reset');
    fireEvent.click(resetButton);

    expect(editor.value).toBe(starterCode);
  });

  test('updates code when starterCode prop changes', () => {
    const { rerender } = render(
      <SqlEditor
        starterCode="SELECT * FROM Practice.Employees;"
        onRun={mockOnRun}
        onSubmit={mockOnSubmit}
        onExplain={mockOnExplain}
      />
    );

    const editor = screen.getByTestId('monaco-editor');
    expect(editor.value).toContain('Practice.Employees');

    rerender(
      <SqlEditor
        starterCode="SELECT * FROM Practice.Departments;"
        onRun={mockOnRun}
        onSubmit={mockOnSubmit}
        onExplain={mockOnExplain}
      />
    );

    expect(editor.value).toContain('Practice.Departments');
  });
});

