/**
 * Unit tests for queryExecutor service
 */

const { executeQuery, compareResults, validateConstraints, generateResultHash } = require('../../services/queryExecutor');
const { getPool } = require('../../config/database');

// Mock database
jest.mock('../../config/database', () => ({
  getPool: jest.fn(),
}));

// Mock sql safety
jest.mock('../../middleware/sqlSafety', () => ({
  validateQuery: jest.fn(() => ({ isValid: true, error: null })),
}));

describe('queryExecutor', () => {
  let mockRequest;
  let mockPool;

  beforeEach(() => {
    mockRequest = {
      timeout: jest.fn().mockReturnThis(),
      query: jest.fn(),
    };

    mockPool = {
      request: jest.fn(() => mockRequest),
    };

    getPool.mockResolvedValue(mockPool);
  });

  describe('executeQuery', () => {
    test('executes valid query successfully', async () => {
      const mockResult = {
        recordset: [
          { EmployeeId: 1, FirstName: 'John' },
          { EmployeeId: 2, FirstName: 'Jane' }
        ]
      };

      mockRequest.query.mockResolvedValue(mockResult);

      const result = await executeQuery('SELECT * FROM Practice.Employees');

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(2);
      expect(result.rowsReturned).toBe(2);
      expect(result.status).toBe('Success');
    });

    test('handles query timeout', async () => {
      const timeoutError = new Error('Query timeout');
      timeoutError.code = 'ETIMEOUT';
      mockRequest.query.mockRejectedValue(timeoutError);

      const result = await executeQuery('SELECT * FROM Practice.Employees');

      expect(result.success).toBe(false);
      expect(result.status).toBe('Timeout');
      expect(result.error).toContain('timeout');
    });

    test('handles query errors', async () => {
      const error = new Error('Invalid column name');
      mockRequest.query.mockRejectedValue(error);

      const result = await executeQuery('SELECT InvalidColumn FROM Practice.Employees');

      expect(result.success).toBe(false);
      expect(result.status).toBe('Error');
      expect(result.error).toContain('Invalid column name');
    });

    test('limits rows with TOP clause', async () => {
      const mockResult = {
        recordset: Array.from({ length: 250 }, (_, i) => ({ id: i }))
      };

      mockRequest.query.mockResolvedValue(mockResult);

      const result = await executeQuery('SELECT * FROM Practice.Employees');

      expect(result.data.length).toBeLessThanOrEqual(200);
      expect(result.rowsReturned).toBe(250);
    });
  });

  describe('compareResults', () => {
    test('compares identical results correctly', () => {
      const actual = [
        { id: 1, name: 'John' },
        { id: 2, name: 'Jane' }
      ];
      const expected = [
        { id: 1, name: 'John' },
        { id: 2, name: 'Jane' }
      ];

      const result = compareResults(actual, expected);

      expect(result.isEqual).toBe(true);
      expect(result.differences).toBeNull();
    });

    test('detects row count mismatch', () => {
      const actual = [{ id: 1 }];
      const expected = [{ id: 1 }, { id: 2 }];

      const result = compareResults(actual, expected);

      expect(result.isEqual).toBe(false);
      expect(result.differences).toContain('Row count mismatch');
    });

    test('detects column mismatch', () => {
      const actual = [{ id: 1, name: 'John' }];
      const expected = [{ id: 1, email: 'john@example.com' }];

      const result = compareResults(actual, expected);

      expect(result.isEqual).toBe(false);
      expect(result.differences).toContain('Column');
    });

    test('handles NULL values correctly', () => {
      const actual = [{ id: 1, value: null }];
      const expected = [{ id: 1, value: null }];

      const result = compareResults(actual, expected);

      expect(result.isEqual).toBe(true);
    });

    test('ignores row order when orderMatters is false', () => {
      const actual = [
        { id: 2, name: 'Jane' },
        { id: 1, name: 'John' }
      ];
      const expected = [
        { id: 1, name: 'John' },
        { id: 2, name: 'Jane' }
      ];

      const result = compareResults(actual, expected, false);

      expect(result.isEqual).toBe(true);
    });
  });

  describe('validateConstraints', () => {
    test('validates mustUseJoin constraint', () => {
      const query = 'SELECT * FROM Employees e INNER JOIN Departments d ON e.DeptId = d.DeptId';
      const constraints = { mustUseJoin: true };

      const result = validateConstraints(query, constraints);

      expect(result.isValid).toBe(true);
      expect(result.violations).toHaveLength(0);
    });

    test('detects missing JOIN constraint violation', () => {
      const query = 'SELECT * FROM Employees';
      const constraints = { mustUseJoin: true };

      const result = validateConstraints(query, constraints);

      expect(result.isValid).toBe(false);
      expect(result.violations).toContain('Query must use JOIN');
    });

    test('validates mustUseGroupBy constraint', () => {
      const query = 'SELECT DeptId, COUNT(*) FROM Employees GROUP BY DeptId';
      const constraints = { mustUseGroupBy: true };

      const result = validateConstraints(query, constraints);

      expect(result.isValid).toBe(true);
    });

    test('validates mustUseWindow constraint', () => {
      const query = 'SELECT *, ROW_NUMBER() OVER (PARTITION BY DeptId ORDER BY Salary) FROM Employees';
      const constraints = { mustUseWindow: true };

      const result = validateConstraints(query, constraints);

      expect(result.isValid).toBe(true);
    });

    test('validates mustNotUseSelectStar constraint', () => {
      const query = 'SELECT EmployeeId, FirstName FROM Employees';
      const constraints = { mustNotUseSelectStar: true };

      const result = validateConstraints(query, constraints);

      expect(result.isValid).toBe(true);
    });

    test('detects SELECT * violation', () => {
      const query = 'SELECT * FROM Employees';
      const constraints = { mustNotUseSelectStar: true };

      const result = validateConstraints(query, constraints);

      expect(result.isValid).toBe(false);
      expect(result.violations).toContain('Query must not use SELECT *');
    });
  });

  describe('generateResultHash', () => {
    test('generates consistent hash for same data', () => {
      const data = [
        { id: 1, name: 'John' },
        { id: 2, name: 'Jane' }
      ];

      const hash1 = generateResultHash(data);
      const hash2 = generateResultHash(data);

      expect(hash1).toBe(hash2);
    });

    test('generates different hash for different data', () => {
      const data1 = [{ id: 1, name: 'John' }];
      const data2 = [{ id: 2, name: 'Jane' }];

      const hash1 = generateResultHash(data1);
      const hash2 = generateResultHash(data2);

      expect(hash1).not.toBe(hash2);
    });

    test('handles empty array', () => {
      const hash = generateResultHash([]);
      expect(hash).toBeDefined();
      expect(typeof hash).toBe('string');
    });
  });
});

