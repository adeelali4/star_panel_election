const AuditLogger = require('../services/auditLogger');

// Helper function to add user context to Sequelize operations
const withAuditContext = (userInfo) => {
  return { userInfo };
};

// Helper function to extract user info from request
const getUserInfoFromRequest = (req) => {
  return AuditLogger.extractUserInfo(req);
};

module.exports = {
  withAuditContext,
  getUserInfoFromRequest
};
