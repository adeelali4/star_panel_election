const OrganizationService = require('../services/organizationService');
const db = require("../models");
const { success, error } = require('../utils/responseHelper');
const CONSTANTS = require('../utils/constants');

class OrganizationController {
  static async getAllOrganizations(req, res, next) {
    try {
      const Organization = await db.Organization.findAll();
      success(res, Organization);
    } catch (error) {
      next(error);
    }
  }

  static async getOrganizationById(req, res, next) {
    try {
      const Organization = await db.Organization.findOne({
        where: { id: req.params.id },
      });

      if (!Organization) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "Organization not found");
      }
      
      success(res, Organization);
    } catch (error) {
      next(error);
    }
  }
  
  static async getOrganizationByUser(req, res, next) {
    try {
      const Organization = await db.Organization.findOne({
        where: { id: req.user.organizationId },
      });

      if (!Organization) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "Organization not found");
      }
      
      success(res, Organization);
    } catch (error) {
      next(error);
    }
  }

  static async createOrganization(req, res, next) {
    try {
      let data = req.body;
      if (req.file) {
        // Save the logo URL (relative path)
        data.logoUrl = `/uploads/organization-logos/${req.file.filename}`;
      }
      const Organization = await OrganizationService.createOrganization(data);
      success(res, Organization);
    } catch (error) {
      next(error);
    }
  }

  static async updateOrganization(req, res, next) {
    try {
      let data = req.body;
      if (req.file) {
        data.logoUrl = `/uploads/organization-logos/${req.file.filename}`;
      }
      await OrganizationService.updateOrganization(req.params.id, data);
      success(res, 'Organization updated successfully');
    } catch (error) {
      next(error);
    }
  }

  static async deleteOrganization(req, res, next) {
    try {
      const { id } = req.params;

      const result = await OrganizationService.deleteOrganization(id);

      if (result === 0) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "Organization not found");
      }

      success(res, "Organization deleted successfully");
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req, res, next) {
    try {
      const { id } = req.params;
      const result = await OrganizationService.updateStatus(id);
      success(res, `Organization status changed to ${result}`);
    } catch (error) {
      next({ message: 'Error reactivating users' });
    }
  };
}

module.exports = OrganizationController;