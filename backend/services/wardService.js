const { Ward } = require('../models');
const { Op } = require("sequelize");

class WardService {
  static async getAllWards() {
    return await Ward.findAll({
      where: {
        status: {
          [Op.ne]: 'deleted'
        }
      },
    });
  }

  static async getWardById(id) {
    return await Ward.findByPk(id);
  }

  static async createWard(data) {
    return await Ward.create(data);
  }

  static async updateWard(id, data) {
    return await Ward.update(data, { where: { id } });
  }

  static async deleteWard(id) {
    return await Ward.update(
      { status: 'deleted' },
      { where: { id } }
    );
  }

  static async getWardByCode(code) {
    return await Ward.findOne({ where: { code } });
  }
}

module.exports = WardService;
