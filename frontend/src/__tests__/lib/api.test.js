/**
 * Unit tests for API client
 */

import axios from 'axios';
import { questionsApi, usersApi } from '@/lib/api';

// Mock axios
jest.mock('axios');
const mockedAxios = axios;

describe('API Client', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedAxios.create.mockReturnValue(mockedAxios);
  });

  describe('questionsApi', () => {
    test('getAll calls correct endpoint', async () => {
      const mockData = { success: true, data: [] };
      mockedAxios.get.mockResolvedValue({ data: mockData });

      await questionsApi.getAll({ difficulty: 'Basics' });

      expect(mockedAxios.get).toHaveBeenCalledWith('/questions', {
        params: { difficulty: 'Basics' }
      });
    });

    test('getById calls correct endpoint', async () => {
      const mockData = { success: true, data: { QuestionId: 1 } };
      mockedAxios.get.mockResolvedValue({ data: mockData });

      await questionsApi.getById(1);

      expect(mockedAxios.get).toHaveBeenCalledWith('/questions/1');
    });

    test('run calls correct endpoint with query', async () => {
      const mockData = { success: true, data: [] };
      mockedAxios.post.mockResolvedValue({ data: mockData });

      await questionsApi.run(1, 'SELECT * FROM Practice.Employees');

      expect(mockedAxios.post).toHaveBeenCalledWith('/questions/1/run', {
        query: 'SELECT * FROM Practice.Employees'
      });
    });

    test('submit calls correct endpoint with query and userId', async () => {
      const mockData = { success: true, status: 'Accepted' };
      mockedAxios.post.mockResolvedValue({ data: mockData });

      await questionsApi.submit(1, 'SELECT * FROM Practice.Employees', 123);

      expect(mockedAxios.post).toHaveBeenCalledWith('/questions/1/submit', {
        query: 'SELECT * FROM Practice.Employees',
        userId: 123
      });
    });

    test('getHint calls correct endpoint', async () => {
      const mockData = { success: true, hint: 'Use JOIN' };
      mockedAxios.get.mockResolvedValue({ data: mockData });

      await questionsApi.getHint(1);

      expect(mockedAxios.get).toHaveBeenCalledWith('/questions/1/hint');
    });

    test('explain calls correct endpoint with query', async () => {
      const mockData = { success: true, explanation: 'This query...' };
      mockedAxios.post.mockResolvedValue({ data: mockData });

      await questionsApi.explain(1, 'SELECT * FROM Practice.Employees');

      expect(mockedAxios.post).toHaveBeenCalledWith('/questions/1/explain', {
        query: 'SELECT * FROM Practice.Employees'
      });
    });
  });

  describe('usersApi', () => {
    test('create calls correct endpoint', async () => {
      const mockData = { success: true, data: { UserId: 1 } };
      mockedAxios.post.mockResolvedValue({ data: mockData });

      await usersApi.create('test@example.com', 'Test User');

      expect(mockedAxios.post).toHaveBeenCalledWith('/users', {
        email: 'test@example.com',
        name: 'Test User'
      });
    });

    test('getStats calls correct endpoint', async () => {
      const mockData = { success: true, data: { topicStats: [] } };
      mockedAxios.get.mockResolvedValue({ data: mockData });

      await usersApi.getStats(1);

      expect(mockedAxios.get).toHaveBeenCalledWith('/users/1/stats');
    });
  });
});

