# REST API - Report Service

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the nodejs folder based on `.env.sample`:
```bash
OPENAI_API_KEY=your-openai-api-key-here
PORT=3000
```

### 3. Start the Server
```bash
npm start
```

The server will be running on `http://localhost:3000`

## API Endpoint

### POST /api/report

Send a question about the employees database and get a report.

**Request:**
```bash
curl -X POST http://localhost:3000/api/report \
  -H "Content-Type: application/json" \
  -d '{"question": "List all employees in the Engineering department"}'
```

**Request Body:**
```json
{
  "question": "List all employees in the Engineering department"
}
```

**Success Response (Code 200):**
```json
{
  "results": [
    {
      "id": 1,
      "name": "John Doe",
      "department": "Engineering",
      "salary": 75000
    },
    {
      "id": 3,
      "name": "Bob Johnson",
      "department": "Engineering",
      "salary": 80000
    }
  ],
  "page_no": 1,
  "size": 2
}
```

## Project Structure

```
backend/
├── controllers/
│   └── reportController.js      # Request validation and response handling
├── services/
│   └── reportService.js         # Business logic for report generation
├── routes/
│   └── reportRoutes.js          # Route definitions
├── database/
│   └── db.js                    # SQLite database setup and initialization
└── index.js                     # Main entry point

.env.sample                      # Environment variables template
package.json                     # Project dependencies and scripts
```

## Workflow of API (Business Logic)

1. Client sends POST request with question
2. Controller validates input using Joi
3. Service sends question to OpenAI with prompt template
4. OpenAI returns SQL SELECT statement
5. Service executes query against SQLite database
6. Results are formatted and returned with pagination info

## Database

The application uses SQLite with the `test_db.db` database file. The `employees` table is automatically created and seeded with sample data on first run.

**Table Schema:**
```sql
CREATE TABLE IF NOT EXISTS employees (
  id INTEGER PRIMARY KEY,
  name TEXT,
  department TEXT,
  salary INTEGER
)
```

**Sample Data:**
- John Doe (Engineering, $75,000)
- Jane Smith (Marketing, $65,000)
- Bob Johnson (Engineering, $80,000)
- Alice Williams (Sales, $70,000)
