require('dotenv').config();
const bcrypt = require("bcryptjs");
const jwt = require('jsonwebtoken');
const db = require("../models");
const { Op } = require('sequelize');
const { success, error } = require('../utils/responseHelper');
const CONSTANTS = require('../utils/constants');

class AuthController {
  static async login(req, res, next) {
    try {
      const {email, password} = req.body;
      const user = await db.User.findOne({
        where : { email },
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
        ],
      });

      if (!user) {
        return error(res, CONSTANTS.CODE.INVALID_CREDENTIALS, 'User not found');
      }

      if(user.status == 'inactive'){
        return error(res, CONSTANTS.CODE.INVALID_CREDENTIALS, "User is inactive");
      }
      else if(user.status == 'suspended'){
        return error(res, CONSTANTS.CODE.INVALID_CREDENTIALS, `User is suspended until ${user.suspendedUntil}. Contact Admin.`);
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return error(res, CONSTANTS.CODE.INVALID_CREDENTIALS, CONSTANTS.MESSAGE.INVALID_CREDENTIALS);
      }

      const wardIds = user.wards ? user.wards.map(ward => ward.id) : [];

      const payload = {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        roleId: user.role.id,
        role: user.role.name, 
        organizationId: user.organization.id,
        organization: user.organization.name,
        wardIds: wardIds
      };

      const token = jwt.sign(payload, process.env.JWT_SECRET_KEY, { expiresIn: process.env.JWT_EXPIRY });

      const data = {...payload, token};
      success(res, data);
    } catch (error) {
      next(error);
    }
  }

}

module.exports = AuthController;