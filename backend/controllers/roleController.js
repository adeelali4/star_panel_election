const RoleService = require('../services/roleService');
const db = require("../models");
const { error, success } = require('../utils/responseHelper');
const CONSTANTS = require('../utils/constants');

class RoleController {
  static async getAllRoles(req, res, next) {
    try {
      const Role = await db.Role.findAll({
        include: [
          {
            model: db.Menu
          }
        ]
      });
      success(res, Role);
    } catch (error) {
      next(error);
    }
  }

  static async getRoleByName(req, res, next) {
    try {
      const Role = await db.Role.findOne({
        where: { name: req.params.name },
      });

      if (!Role) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "Role not found");
      }
      
      success(res, Role);
    } catch (error) {
      next(error);
    }
  }

  static async getRoleById(req, res, next) {
    try {
      const Role = await db.Role.findOne({
        where: { id: req.params.id },
      });

      if (!Role) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "Role not found");
      }
      
      success(res, Role);
    } catch (error) {
      next(error);
    }
  }

  static async createRole(req, res, next) {
    try {
      const exist = await db.Role.findOne({
        where: { name: req.body.name },
      });

      if(exist){
        return error(res, CONSTANTS.CODE.ALREADY_EXISTS, "Role already exist");
      }
      
      const Role = await RoleService.createRole(req.body);
      success(res, Role);
    } catch (error) {
      next(error);
    }
  }

  static async updateRole(req, res, next) {
    try {
      await RoleService.updateRole(req.params.id, req.body);
      success(res, 'Role updated successfully');
    } catch (error) {
      next(error);
    }
  }

  static async deleteRole(req, res, next) {
    try {
      const { id } = req.params;

      const result = await RoleService.deleteRole(id);

      if (result === 0) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "Role not found");
      }

      success(res, "Role deleted successfully");
    } catch (error) {
      next(error);
    }
  }

  static async assignMenu(req, res, next) {
    try {
      const { roleId, menuIds } = req.body;
      const Role = await db.Role.findByPk(roleId);

      if(!Role){
        return error(res, "Role not found");
      }

      await Role.setMenus(menuIds);
      success(res, Role);
    } catch (error) {
      next(error);
    }
  }

  static async getMenuByRole(req, res, next) {
    try {
      const { roleId } = req.params;
      const Role = await db.Role.findByPk(roleId, {
        include: [
          {
            model: db.Menu
          }
        ]
      });

      success(res, Role);
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req, res, next) {
    try {
      const { id } = req.params;
      const result = await RoleService.updateStatus(id);
      success(res, `Role status changed to ${result}`);
    } catch (error) {
      next({ message: 'Error updating role status' });
    }
  }
}

module.exports = RoleController;