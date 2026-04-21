const { OpenAI } = require('openai');
const { getDatabase } = require('../database/db');

const TABLES_SCHEMA = `
TABLE: employees
Columns: id (INTEGER PRIMARY KEY), name (TEXT), department (TEXT), salary (INTEGER)
`;

const SYSTEM_PROMPT = `As expert SQL Generator, create SELECT statement from tables in section [[TABLES]] only

and following from rules in section [[RULES]]

[[TABLES]]

${TABLES_SCHEMA}

[[RULES]]

Output show only SQL statement and not show other information

Generate only SELECT statement

If user want to other operations, return value "No No No !!"`;

class ReportService {
  constructor() {
    this.openai = null;
  }

  initializeOpenAI() {
    if (!this.openai) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
      });
    }
  }

  async generateSQLFromQuestion(question) {
    this.initializeOpenAI();
    const message = await this.openai.chat.completions.create({
      model: 'gpt-5.4-nano',
      max_completion_tokens: 1024,
      messages: [
        {
          role: 'system',
          content: SYSTEM_PROMPT
        },
        {
          role: 'user',
          content: question
        }
      ]
    });

    const sqlStatement = message.choices[0]?.message?.content?.trim() ?? null;

    return sqlStatement;
  }

  async executeQuery(sqlStatement) {
    const db = getDatabase();
    
    try {
      const stmt = db.prepare(sqlStatement);
      const results = stmt.all();
      return results;
    } catch (error) {
      throw new Error(`Database query failed: ${error.message}`);
    }
  }

  async getReport(question) {
    // Generate SQL from question
    const sqlStatement = await this.generateSQLFromQuestion(question);
    
    if (!sqlStatement) {
      throw new Error('Failed to generate SQL statement');
    }

    if (sqlStatement.includes('No No No')) {
      throw new Error('Only SELECT queries are supported');
    }

    // Execute query
    const results = await this.executeQuery(sqlStatement);

    // Format response with pagination (success case: page_no=1, size=10)
    return {
      results: results.length > 0 ? results : [],
      page_no: 1,
      size: Math.min(results.length, 10)
    };
  }
}

module.exports = new ReportService();
