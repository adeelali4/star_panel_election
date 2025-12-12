require('dotenv').config();
const UserService = require('../services/userService');
const db = require("../models");
const jwt = require('jsonwebtoken');
const { success, error } = require('../utils/responseHelper');
const CONSTANTS = require('../utils/constants');

class UserController {
  static async getAllUsers(req, res, next) {
    try {
      const User = await db.User.findAll({
        attributes: { exclude: ['password'] },
        include: [
          {
            model: db.Role,
          },
          {
            model: db.Organization
          },
          {
            model: db.Ward,
            through: { attributes: [] }
          }
        ]
      });
      success(res, User);
    } catch (error) {
      next(error);
    }
  }


  static async getAllUsersByOrg(req, res, next) {
    try {
      const User = await db.User.findAll({
        attributes: { exclude: ['password'] },
        where: {
          organizationId: req.user.organizationId
        },
        include: [
          {
            model: db.Role,
          },
          {
            model: db.Organization
          },
          {
            model: db.Ward,
            through: { attributes: [] }
          }
        ]
      });
      success(res, User);
    } catch (error) {
      next(error);
    }
  }

  static async getUserByRole(req, res, next) {
    try {
      const { id } = req.params;
      const User = await UserService.getUserByRoleId(id);
      success(res, User);
    } catch (error) {
      next(error);
    }
  }

  static async getUserByRoleName(req, res, next) {
    try {
      const { name } = req.params;
      const User = await db.User.findAll({
        where: {
          '$role.name$': name,
        },
        attributes: { exclude: ['password'] },
        include: [
          {
            model: db.Role,
          },
          {
            model: db.Organization
          },
          {
            model: db.Ward,
            through: { attributes: [] }
          }
        ]
      });
      success(res, User);
    } catch (error) {
      next(error);
    }
  }

  static async getUserById(req, res, next) {
    try {
      const User = await UserService.getUserById(req.params.id);

      if (!User) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "User not found");
      }

      success(res, User);
    } catch (error) {
      next(error);
    }
  }

  static async createUser(req, res, next) {
    try {
      const requiredFields = ['email', 'password', 'firstName', 'lastName', 'roleId'];
      for (const field of requiredFields) {
        if (!req.body[field]) {
          return error(res, CONSTANTS.CODE.ERROR, `${field} is required field`);
        }
      }

      const exist = await db.User.findOne({
        where: { email : req.body.email }
      });

      if (exist) {
        return error(res, CONSTANTS.CODE.ALREADY_EXISTS, "Email already exist");
      }      

      // if (req.user.role !== 'SUPER_ADMIN') {
        req.body.organizationId = req.user.organizationId
      // } else if (!req.body.organizationId) {
      //   return error(res, CONSTANTS.CODE.ERROR, "Organization ID is required for SUPER_ADMIN");
      // }
      
      const User = await UserService.createUser(req.body);
      success(res, User);
    } catch (error) {
      next(error);
    }
  }

  static async updateUser(req, res, next) {
    try {
      delete req.body.password;
      if (req.user.role !== 'SUPER_ADMIN') {
        req.body.organizationId = req.user.organizationId
      }
      await UserService.updateUser(req.params.id, req.body);
      success(res, 'User updated successfully', {});
    } catch (error) {
      next(error);
    }
  }

  static async deleteUser(req, res, next) {
    try {
      const { id } = req.params;

      const result = await UserService.deleteUser(id);

      if (result === 0) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "User not found");
      }

      success(res, "User deleted successfully");
    } catch (error) {
      next(error);
    }
  }

  static async suspendUser(req, res, next) {
    const { userId, duration } = req.body;
    try {
      const response = await UserService.suspendUser(userId, duration);

      success(res, response);
    } catch (error) {
      next({ message: 'Error suspending user' });
    }
  };

  static async reactivateUsers() {
    try {
      await UserService.reactivateUsers();
      success(res, `Reactivated suspended users`);
    } catch (error) {
      next({ message: 'Error reactivating users' });
    }
  };

  static async updateStatus(req, res, next) {
    try {
      const { id } = req.params;
      const result = await UserService.updateStatus(id);
      success(res, `User status changed to ${result}`);
    } catch (error) {
      next({ message: 'Error reactivating users' });
    }
  };

  static async changePassword(req, res, next) {
    try {
      const { oldPassword, newPassword } = req.body;

      if (!oldPassword || !newPassword) {
        return error(res, CONSTANTS.CODE.ERROR, "Both oldPassword and newPassword are required");
      }

      if (newPassword.length < 4) {
        return error(res, CONSTANTS.CODE.ERROR, "New password must be at least 4 characters long");
      }

      const userId = req.user.id;

      await UserService.changePassword(userId, oldPassword, newPassword);
      success(res, 'Password changed successfully', {});
    } catch (err) {
      if (err.message === 'Old password is incorrect') {
        return error(res, CONSTANTS.CODE.ERROR, err.message);
      }
      if (err.message === 'User not found') {
        return error(res, CONSTANTS.CODE.NOT_FOUND, err.message);
      }
      next(err);
    }
  }

  static async adminChangePassword(req, res, next) {
    try {
      const { userId, newPassword } = req.body;

      if (!userId || !newPassword) {
        return error(res, CONSTANTS.CODE.ERROR, "Both userId and newPassword are required");
      }

      if (newPassword.length < 6) {
        return error(res, CONSTANTS.CODE.ERROR, "New password must be at least 6 characters long");
      }

      await UserService.adminChangePassword(userId, newPassword);
      success(res, 'Password changed successfully by admin', {});
    } catch (err) {
      if (err.message === 'User not found') {
        return error(res, CONSTANTS.CODE.NOT_FOUND, err.message);
      }
      next(err);
    }
  }

}

module.exports = UserController;