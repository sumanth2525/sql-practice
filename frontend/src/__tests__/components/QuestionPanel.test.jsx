/**
 * Unit tests for QuestionPanel component
 */

import { render, screen, fireEvent } from '@testing-library/react';
import QuestionPanel from '@/components/QuestionPanel';

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  BookOpen: () => <span data-testid="book-icon">Book</span>,
  Lightbulb: () => <span data-testid="lightbulb-icon">Lightbulb</span>,
  HelpCircle: () => <span data-testid="help-icon">Help</span>,
}));

describe('QuestionPanel Component', () => {
  const mockOnGetHint = jest.fn();
  const mockOnShowExplanation = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders empty state when no question provided', () => {
    render(
      <QuestionPanel
        question={null}
        onGetHint={mockOnGetHint}
        onShowExplanation={mockOnShowExplanation}
      />
    );

    expect(screen.getByText('Select a question to get started')).toBeInTheDocument();
  });

  test('renders question details when question is provided', () => {
    const question = {
      QuestionId: 1,
      Title: 'Test Question',
      Topic: 'SELECT',
      Difficulty: 'Basics',
      Prompt: 'Write a query to select all employees',
      StarterCode: 'SELECT * FROM Practice.Employees;',
      SchemaContext: JSON.stringify({ tables: ['Practice.Employees'] }),
      Explanation: 'This is the explanation',
      CommonMistakes: 'Common mistake 1'
    };

    render(
      <QuestionPanel
        question={question}
        onGetHint={mockOnGetHint}
        onShowExplanation={mockOnShowExplanation}
      />
    );

    expect(screen.getByText('Test Question')).toBeInTheDocument();
    expect(screen.getByText('SELECT')).toBeInTheDocument();
    expect(screen.getByText('Basics')).toBeInTheDocument();
    expect(screen.getByText('Write a query to select all employees')).toBeInTheDocument();
  });

  test('displays hint when hint is provided', () => {
    const question = {
      QuestionId: 1,
      Title: 'Test Question',
      Topic: 'SELECT',
      Difficulty: 'Basics',
      Prompt: 'Test prompt'
    };

    render(
      <QuestionPanel
        question={question}
        hint="This is a hint"
        onGetHint={mockOnGetHint}
        onShowExplanation={mockOnShowExplanation}
      />
    );

    const hintTab = screen.getByText('Hint');
    fireEvent.click(hintTab);

    expect(screen.getByText('This is a hint')).toBeInTheDocument();
  });

  test('calls onGetHint when hint tab is clicked and no hint exists', () => {
    const question = {
      QuestionId: 1,
      Title: 'Test Question',
      Topic: 'SELECT',
      Difficulty: 'Basics',
      Prompt: 'Test prompt'
    };

    render(
      <QuestionPanel
        question={question}
        onGetHint={mockOnGetHint}
        onShowExplanation={mockOnShowExplanation}
      />
    );

    const hintTab = screen.getByText('Hint');
    fireEvent.click(hintTab);

    expect(mockOnGetHint).toHaveBeenCalledTimes(1);
  });

  test('displays explanation tab content', () => {
    const question = {
      QuestionId: 1,
      Title: 'Test Question',
      Topic: 'SELECT',
      Difficulty: 'Basics',
      Prompt: 'Test prompt',
      Explanation: 'This is the explanation',
      ReferenceQuery: 'SELECT * FROM Practice.Employees;',
      CommonMistakes: 'Common mistake'
    };

    render(
      <QuestionPanel
        question={question}
        explanation="Additional explanation"
        onGetHint={mockOnGetHint}
        onShowExplanation={mockOnShowExplanation}
      />
    );

    const explanationTab = screen.getByText('Explanation');
    fireEvent.click(explanationTab);

    expect(screen.getByText('Solution Explanation:')).toBeInTheDocument();
    expect(screen.getByText('Reference Solution:')).toBeInTheDocument();
  });

  test('safely handles invalid JSON in SchemaContext', () => {
    const question = {
      QuestionId: 1,
      Title: 'Test Question',
      Topic: 'SELECT',
      Difficulty: 'Basics',
      Prompt: 'Test prompt',
      SchemaContext: 'invalid json {'
    };

    render(
      <QuestionPanel
        question={question}
        onGetHint={mockOnGetHint}
        onShowExplanation={mockOnShowExplanation}
      />
    );

    // Should not crash, should display raw string
    expect(screen.getByText('Test Question')).toBeInTheDocument();
  });
});

