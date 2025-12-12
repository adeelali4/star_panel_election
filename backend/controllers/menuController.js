const db = require("../models");
const { success, error } = require('../utils/responseHelper');
const CONSTANTS = require('../utils/constants');

class MenuController {
  static async getAllMenus(req, res, next) {
    try {
      const Menu = await db.Menu.findAll();
      success(res, Menu);
    } catch (error) {
      next(error);
    }
  }

  static async getMenuById(req, res, next) {
    try {
      const Menu = await db.Menu.findOne({
        where: { id: req.params.id },
      });

      if (!Menu) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "Menu not found");
      }
      
      success(res, Menu);
    } catch (error) {
      next(error);
    }
  }

  static async createMenu(req, res, next) {
    try {
      const Menu = await db.Menu.create(req.body);
      success(res, Menu);
    } catch (error) {
      next(error);
    }
  }

  static async updateMenu(req, res, next) {
    try {
      const { id } = req.params;
      await db.Menu.update(req.body, { where: { id } });
      success(res, 'Menu updated successfully');
    } catch (error) {
      next(error);
    }
  }

  static async deleteMenu(req, res, next) {
    try {
      const { id } = req.params;
      const result = await db.Menu.destroy({ where: { id } });

      if (result === 0) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "Menu not found");
      }

      success(res, "Menu deleted successfully");
    } catch (error) {
      next(error);
    }
  }
}

module.exports = MenuController;