require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { initializeDatabase } = require('./database/db');
const reportRoutes = require('./routes/reportRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', reportRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Report API is running' });
});

// Initialize database and start server
function startServer() {
  try {
    initializeDatabase();
    console.log('Database initialized successfully');

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

module.exports = app;
