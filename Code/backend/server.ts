import express from 'express';
import cors from 'cors';
import { initializeDatabase } from './db/connection';
import authRoutes from './routes/authRoute';
// Import any other routes you have created

const app = express();
const PORT = process.env.PORT || 3000; // Set default port to 3000

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/auth', authRoutes);
// Add other routes here
// app.use('/api/other-route', otherRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Server is running' });
});

// Start server
const startServer = async () => {
  try {
    // Initialize database connection
    await initializeDatabase();
    
    // Start the Express server
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
