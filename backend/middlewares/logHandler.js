const db = require("../models");

const auditLogger = async (req, res, next) => {
  res.on("finish", async () => {
    try {
      if (!req.user) return; // Ensure user is authenticated

      if(req.method == 'GET') return;

      const { id: userId, role: userRole, organizationId } = req.user; // Extract user details
      const { method, originalUrl, body, params, ip } = req;

      const action = `${method} ${originalUrl}`;
      const entityType = originalUrl.split("/")[2] || "Unknown"; // Extract entity name from /api/entity
      const entityId = params.id ? parseInt(params.id) : null; // Parse ID as integer or null

      // Truncate details if too long
      let details = JSON.stringify(body);
      if (details.length > 60000) {
        details = details.substring(0, 60000) + '...[truncated]';
      }

      await db.AuditLog.create({
        userId,
        userRole,
        organizationId,
        action,
        entityType,
        entityId: entityId || null, // Ensure null instead of undefined
        details,
        ipAddress: ip,
        userAgent: req.headers["user-agent"] || null,
      });
    } catch (error) {
      // Log the error but don't crash the application
      console.error('Audit logging error:', error.message);
    }
  });

  next();
};

module.exports = auditLogger;