class AuditLogger {
  static async logModelChange(modelName, action, recordId, oldValues, newValues, userId, userRole, ipAddress, userAgent, organizationId) {
    try {
      // Use require inside the method to avoid circular dependency
      const db = require('../models');
      const LogModel = db[`${modelName}Log`];
      
      if (!LogModel) {
        console.error(`Log model ${modelName}Log not found`);
        return;
      }

      // Calculate changed fields for updates
      let changedFields = null;
      if (action === 'UPDATE' && oldValues && newValues) {
        changedFields = [];
        for (const key in newValues) {
          if (oldValues[key] !== newValues[key]) {
            changedFields.push({
              field: key,
              oldValue: oldValues[key],
              newValue: newValues[key]
            });
          }
        }
      }

      const logData = {
        recordId,
        organizationId,
        action,
        userId,
        userRole,
        oldValues: oldValues || null,
        newValues: newValues || null,
        changedFields,
        ipAddress,
        userAgent,
        timestamp: new Date()
      };

      await LogModel.create(logData);
    } catch (error) {
      console.error(`Error logging ${modelName} change:`, error);
    }
  }

  static extractUserInfo(req) {
    return {
      userId: req.user?.id || null,
      userRole: req.user?.role || null,
      ipAddress: req.ip || req.connection?.remoteAddress || null,
      userAgent: req.get('User-Agent') || null,
      organizationId: req.user?.organizationId || null
    };
  }

  static setupModelHooks(model, modelName) {
    // After Create Hook
    model.addHook('afterCreate', async (instance, options) => {
      const userInfo = options.userInfo || {};
      await AuditLogger.logModelChange(
        modelName,
        'CREATE',
        instance.id,
        null,
        instance.dataValues,
        userInfo.userId,
        userInfo.userRole,
        userInfo.ipAddress,
        userInfo.userAgent,
        instance.organizationId || userInfo.organizationId
      );
    });

    // After Update Hook
    model.addHook('afterUpdate', async (instance, options) => {
      const userInfo = options.userInfo || {};
      const oldValues = instance._previousDataValues;
      const newValues = instance.dataValues;

      await AuditLogger.logModelChange(
        modelName,
        'UPDATE',
        instance.id,
        oldValues,
        newValues,
        userInfo.userId,
        userInfo.userRole,
        userInfo.ipAddress,
        userInfo.userAgent,
        instance.organizationId || userInfo.organizationId
      );
    });

    // After Destroy Hook
    model.addHook('afterDestroy', async (instance, options) => {
      const userInfo = options.userInfo || {};
      await AuditLogger.logModelChange(
        modelName,
        'DELETE',
        instance.id,
        instance.dataValues,
        null,
        userInfo.userId,
        userInfo.userRole,
        userInfo.ipAddress,
        userInfo.userAgent,
        instance.organizationId || userInfo.organizationId
      );
    });
  }

  static async getRecordHistory(modelName, recordId, organizationId = null) {
    try {
      // Use require inside the method to avoid circular dependency
      const db = require('../models');
      const LogModel = db[`${modelName}Log`];
      
      if (!LogModel) {
        throw new Error(`Log model ${modelName}Log not found`);
      }

      const whereClause = { recordId };
      if (organizationId) {
        whereClause.organizationId = organizationId;
      }

      const history = await LogModel.findAll({
        where: whereClause,
        order: [['timestamp', 'DESC']],
        include: [
          {
            model: db.User,
            attributes: ['id', 'firstName', 'lastName', 'email'],
            required: false
          }
        ]
      });

      return history;
    } catch (error) {
      console.error(`Error getting record history for ${modelName}:`, error);
      throw error;
    }
  }

  static async getModelHistory(modelName, organizationId = null, limit = 100) {
    try {
      // Use require inside the method to avoid circular dependency
      const db = require('../models');
      const LogModel = db[`${modelName}Log`];
      
      if (!LogModel) {
        throw new Error(`Log model ${modelName}Log not found`);
      }

      const whereClause = {};
      if (organizationId) {
        whereClause.organizationId = organizationId;
      }

      const history = await LogModel.findAll({
        where: whereClause,
        order: [['timestamp', 'DESC']],
        limit,
        include: [
          {
            model: db.User,
            attributes: ['id', 'firstName', 'lastName', 'email'],
            required: false
          }
        ]
      });

      return history;
    } catch (error) {
      console.error(`Error getting model history for ${modelName}:`, error);
      throw error;
    }
  }
}

module.exports = AuditLogger;
