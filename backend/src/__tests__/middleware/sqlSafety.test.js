/**
 * Unit tests for SQL safety middleware
 */

const { validateQuery, sanitizeQuery, sqlSafetyMiddleware } = require('../../middleware/sqlSafety');

describe('sqlSafety', () => {
  describe('validateQuery', () => {
    test('allows valid SELECT query', () => {
      const result = validateQuery('SELECT * FROM Practice.Employees');
      expect(result.isValid).toBe(true);
      expect(result.error).toBeNull();
    });

    test('blocks DROP statement', () => {
      const result = validateQuery('DROP TABLE Employees');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('DROP');
    });

    test('blocks ALTER statement', () => {
      const result = validateQuery('ALTER TABLE Employees ADD COLUMN Test INT');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('ALTER');
    });

    test('blocks DELETE statement', () => {
      const result = validateQuery('DELETE FROM Employees WHERE Id = 1');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('DELETE');
    });

    test('blocks UPDATE statement', () => {
      const result = validateQuery('UPDATE Employees SET Salary = 100000');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('UPDATE');
    });

    test('blocks INSERT statement', () => {
      const result = validateQuery('INSERT INTO Employees VALUES (1, "John")');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('INSERT');
    });

    test('blocks EXEC statement', () => {
      const result = validateQuery('EXEC sp_helpdb');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('EXEC');
    });

    test('requires query to start with SELECT', () => {
      const result = validateQuery('WITH CTE AS (SELECT * FROM Employees) SELECT * FROM CTE');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('must start with SELECT');
    });

    test('blocks multiple statements', () => {
      const result = validateQuery('SELECT * FROM Employees; SELECT * FROM Departments;');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('Multiple statements');
    });

    test('blocks queries exceeding length limit', () => {
      const longQuery = 'SELECT * FROM Practice.Employees' + 'x'.repeat(10000);
      const result = validateQuery(longQuery);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('exceeds maximum length');
    });

    test('handles empty query', () => {
      const result = validateQuery('');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('non-empty string');
    });

    test('handles null query', () => {
      const result = validateQuery(null);
      expect(result.isValid).toBe(false);
    });
  });

  describe('sanitizeQuery', () => {
    test('removes single-line comments', () => {
      const query = 'SELECT * FROM Employees -- This is a comment';
      const result = sanitizeQuery(query);
      expect(result).not.toContain('--');
    });

    test('removes multi-line comments', () => {
      const query = 'SELECT * /* comment */ FROM Employees';
      const result = sanitizeQuery(query);
      expect(result).not.toContain('/*');
      expect(result).not.toContain('*/');
    });

    test('normalizes whitespace', () => {
      const query = 'SELECT    *   FROM     Employees';
      const result = sanitizeQuery(query);
      expect(result).toMatch(/SELECT \* FROM Employees/);
    });

    test('trims query', () => {
      const query = '   SELECT * FROM Employees   ';
      const result = sanitizeQuery(query);
      expect(result).toBe('SELECT * FROM Employees');
    });
  });
});

