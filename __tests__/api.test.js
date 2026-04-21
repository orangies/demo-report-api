const request = require('supertest');
const express = require('express');

// Mock dependencies before requiring app modules
jest.mock('../backend/database/db', () => ({
  initializeDatabase: jest.fn(),
  getDatabase: jest.fn(),
  closeDatabase: jest.fn(),
}));

jest.mock('openai', () => {
  return {
    OpenAI: jest.fn().mockImplementation(() => ({
      chat: {
        completions: {
          create: jest.fn(),
        },
      },
    })),
  };
});

const { getDatabase } = require('../backend/database/db');
const { OpenAI } = require('openai');
const reportRoutes = require('../backend/routes/reportRoutes');
const reportService = require('../backend/services/reportService');

function buildApp() {
  const app = express();
  app.use(express.json());
  app.use('/api', reportRoutes);
  return app;
}

describe('POST /api/report', () => {
  let app;
  let mockOpenAIInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    reportService.openai = null; // reset singleton so OpenAI is re-instantiated each test
    app = buildApp();

    mockOpenAIInstance = {
      chat: {
        completions: {
          create: jest.fn(),
        },
      },
    };
    OpenAI.mockImplementation(() => mockOpenAIInstance);
  });

  describe('Data not found case (404 Not Found)', () => {
    it('should return 404 with message when query returns no rows', async () => {
      mockOpenAIInstance.chat.completions.create.mockResolvedValue({
        choices: [{ message: { content: 'SELECT * FROM employees WHERE id = 9999' } }],
      });

      const mockDb = {
        prepare: jest.fn().mockReturnValue({
          all: jest.fn().mockReturnValue([]),
        }),
      };
      getDatabase.mockReturnValue(mockDb);

      const response = await request(app)
        .post('/api/report')
        .send({ question: 'Show employee with id 9999' });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ message: 'Data not found' });
    });
  });

  describe('System error case (500 Internal Server Error)', () => {
    it('should return 500 with message when OpenAI throws an error', async () => {
      mockOpenAIInstance.chat.completions.create.mockRejectedValue(
        new Error('OpenAI service unavailable')
      );

      const response = await request(app)
        .post('/api/report')
        .send({ question: 'Show all employees' });

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ message: 'System error' });
    });

    it('should return 500 with message when database throws an error', async () => {
      mockOpenAIInstance.chat.completions.create.mockResolvedValue({
        choices: [{ message: { content: 'SELECT * FROM employees' } }],
      });

      const mockDb = {
        prepare: jest.fn().mockReturnValue({
          all: jest.fn().mockImplementation(() => { throw new Error('DB connection failed'); }),
        }),
      };
      getDatabase.mockReturnValue(mockDb);

      const response = await request(app)
        .post('/api/report')
        .send({ question: 'Show all employees' });

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ message: 'System error' });
    });
  });

  describe('Success case (200 OK)', () => {
    it('should return results with dynamic column names and pagination info', async () => {
      const mockRows = [
        { id: 1, name: 'John Doe', department: 'Engineering', salary: 75000 },
        { id: 2, name: 'Jane Smith', department: 'Marketing', salary: 65000 },
      ];

      mockOpenAIInstance.chat.completions.create.mockResolvedValue({
        choices: [
          { message: { content: 'SELECT * FROM employees' } },
        ],
      });

      const mockDb = {
        prepare: jest.fn().mockReturnValue({
          all: jest.fn().mockReturnValue(mockRows),
        }),
      };
      getDatabase.mockReturnValue(mockDb);

      const response = await request(app)
        .post('/api/report')
        .send({ question: 'Show all employees' });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('results');
      expect(response.body).toHaveProperty('page_no', 1);
      expect(response.body).toHaveProperty('size');
      expect(Array.isArray(response.body.results)).toBe(true);
      expect(response.body.results.length).toBe(2);
      expect(response.body.results[0]).toHaveProperty('id');
      expect(response.body.results[0]).toHaveProperty('name');
      expect(response.body.results[0]).toHaveProperty('department');
      expect(response.body.results[0]).toHaveProperty('salary');
    });
  });
});
