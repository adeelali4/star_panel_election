const AuditLogger = require('../services/auditLogger');

// Middleware to add user context to Sequelize operations
const auditMiddleware = (req, res, next) => {
  const userInfo = AuditLogger.extractUserInfo(req);
  
  // Store original Sequelize methods
  const originalCreate = req.app.locals.db?.sequelize?.Model?.prototype?.save || null;
  
  // Override Sequelize operations to include user context
  if (req.user) {
    // Add userInfo to request for controllers to use
    req.auditUserInfo = userInfo;
  }
  
  next();
};

module.exports = auditMiddleware;
