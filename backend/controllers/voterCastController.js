const VoterCastService = require('../services/voterCastService');
const { success, error } = require('../utils/responseHelper');
const CONSTANTS = require('../utils/constants');

class VoterCastController {
  static async markVoterAsCast(req, res, next) {
    try {
      const { voterId, remarks } = req.body;

      if (!voterId) {
        return error(res, CONSTANTS.CODE.ERROR, "voterId is required field");
      }

      const castedBy = req.user.id;

      const voterCast = await VoterCastService.markVoterAsCast(voterId, castedBy, remarks);
      success(res, voterCast);
    } catch (err) {
      if (err.message === 'Voter has already cast their vote') {
        return error(res, CONSTANTS.CODE.ALREADY_EXISTS, err.message);
      }
      next(err);
    }
  }

  static async getAllCastedVoters(req, res, next) {
    try {
      const filters = {
        wardId: req.query.wardId,
        castedBy: req.query.castedBy,
        startDate: req.query.startDate,
        endDate: req.query.endDate
      };

      const castedVoters = await VoterCastService.getAllCastedVoters(filters);
      success(res, castedVoters);
    } catch (err) {
      next(err);
    }
  }

  static async getCastedVoterById(req, res, next) {
    try {
      const voterCast = await VoterCastService.getCastedVoterById(req.params.id);
      
      if (!voterCast) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "Voter cast record not found");
      }

      success(res, voterCast);
    } catch (err) {
      next(err);
    }
  }

  static async checkIfVoterCasted(req, res, next) {
    try {
      const { voterId } = req.params;
      const hasCasted = await VoterCastService.checkIfVoterCasted(voterId);
      success(res, { voterId: parseInt(voterId), hasCasted });
    } catch (err) {
      next(err);
    }
  }

  static async getVoterCastStats(req, res, next) {
    try {
      const { wardId } = req.query;
      const stats = await VoterCastService.getVoterCastStats(wardId);
      success(res, stats);
    } catch (err) {
      next(err);
    }
  }

  static async deleteCast(req, res, next) {
    try {
      const { id } = req.params;

      const result = await VoterCastService.deleteCast(id);

      if (result === 0) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "Voter cast record not found");
      }

      success(res, 'Voter cast record deleted successfully', {});
    } catch (err) {
      next(err);
    }
  }

  static async getDetailedStats(req, res, next) {
    try {
      const { wardId } = req.query;
      const stats = await VoterCastService.getDetailedStats(wardId);
      success(res, stats);
    } catch (err) {
      next(err);
    }
  }

  static async getAllCastedVotersByCastedUser(req, res, next) {
    try {
      const castedBy = req.user.id;
      const castedVoters = await VoterCastService.getAllCastedVotersByCastedUser(castedBy);
      success(res, castedVoters);
    } catch (err) {
      next(err);
    }
  }

  static async deleteAllCasts(req, res, next) {
    try {
      const result = await VoterCastService.deleteAllCasts();
      success(res, 'All voter cast records deleted successfully', { deletedCount: result });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = VoterCastController;
