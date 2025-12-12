const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const { swaggerUi, specs } = require('./utils/swagger');
const { sequelize } = require('./models');

const roleRoutes = require('./routes/roleRouters');
const userRoutes = require('./routes/userRouters');
const authRoutes = require('./routes/authRoutes');
const menuRoutes = require('./routes/menuRouters');
const organizationRoutes = require('./routes/organizationRouters');
const wardRoutes = require('./routes/wardRouters');
const voterRoutes = require('./routes/voterRouters');
const voterCastRoutes = require('./routes/voterCastRouters');

const errorHandler = require('./middlewares/errorHandler');
const path = require('path');
const auditLogger = require('./middlewares/logHandler');
const preventRedirectLoop = require('./middlewares/preventRedirectLoop');

const app = express();

// CORS configuration
app.use(cors({
  origin: '*', // Adjust this as needed for security
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// cPanel hosting configuration
app.set('trust proxy', true); // Important for cPanel hosting
app.enable('trust proxy');

// Middleware
app.use(bodyParser.json());

app.use(auditLogger);
app.use(preventRedirectLoop);

// Routes
app.use("/api/auth", authRoutes);

app.use("/api/role", roleRoutes); 
app.use("/api/user", userRoutes); 
app.use("/api/menu", menuRoutes);
app.use("/api/organization", organizationRoutes);
app.use("/api/ward", wardRoutes);
app.use("/api/voter", voterRoutes);
app.use("/api/voter-cast", voterCastRoutes);

//swagger - cPanel optimized configuration
app.get('/api-docs/swagger.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.send(specs);
});

// Swagger UI setup for cPanel hosting
const swaggerOptions = {
  explorer: true,
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    tryItOutEnabled: true,
    requestInterceptor: (req) => {
      // Handle cPanel subdirectory if needed
      return req;
    }
  },
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Order Management API Docs'
};

app.use('/api-docs', swaggerUi.serve);
app.get('/api-docs', swaggerUi.setup(specs, swaggerOptions));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Error handling middleware
app.use(errorHandler);

// Health check route
app.get("/health", (req, res) => {
  res.json({ 
    status: "OK", 
    message: "Server is running",
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development'
  });
});

// Test route for check if server is running or not
app.get("/test", (req, res) => {
  res.json({ message: "server is running" });
});

// Handle undefined routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    status: 404,
    message: "Route not found.",
    data: {},
  });
});

// Database sync and server start
const PORT = process.env.PORT || 4000;
const HOST = process.env.HOST || 'localhost';
sequelize
  .sync({ alter: true }) // Auto-create/update tables
  .then(() => {
    console.log('Database synchronized');
    app.listen(PORT, () => console.log(`Server running on http://${HOST}:${PORT}`));
  })
  .catch((err) => console.error('Database connection failed:', err));

// app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));