const WardService = require('../services/wardService');
const { success, error } = require('../utils/responseHelper');
const CONSTANTS = require('../utils/constants');

class WardController {
  static async getAllWards(req, res, next) {
    try {
      const wards = await WardService.getAllWards();
      success(res, wards);
    } catch (err) {
      next(err);
    }
  }

  static async getWardById(req, res, next) {
    try {
      const ward = await WardService.getWardById(req.params.id);
      
      if (!ward) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "Ward not found");
      }

      success(res, ward);
    } catch (err) {
      next(err);
    }
  }

  static async createWard(req, res, next) {
    try {
      const requiredFields = ['wardName', 'code'];
      for (const field of requiredFields) {
        if (!req.body[field]) {
          return error(res, CONSTANTS.CODE.ERROR, `${field} is required field`);
        }
      }

      const exist = await WardService.getWardByCode(req.body.code);
      if (exist) {
        return error(res, CONSTANTS.CODE.ALREADY_EXISTS, "Ward code already exists");
      }

      const ward = await WardService.createWard(req.body);
      success(res, ward);
    } catch (err) {
      next(err);
    }
  }

  static async updateWard(req, res, next) {
    try {
      const { id } = req.params;

      if (req.body.code) {
        const exist = await WardService.getWardByCode(req.body.code);
        if (exist && exist.id !== parseInt(id)) {
          return error(res, CONSTANTS.CODE.ALREADY_EXISTS, "Ward code already exists");
        }
      }

      const result = await WardService.updateWard(id, req.body);

      if (result[0] === 0) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "Ward not found");
      }

      success(res, 'Ward updated successfully', {});
    } catch (err) {
      next(err);
    }
  }

  static async deleteWard(req, res, next) {
    try {
      const { id } = req.params;

      const result = await WardService.deleteWard(id);

      if (result[0] === 0) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "Ward not found");
      }

      success(res, 'Ward deleted successfully', {});
    } catch (err) {
      next(err);
    }
  }
}

module.exports = WardController;
