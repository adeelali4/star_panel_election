const CONSTANTS = require("./constants");
const { error } = require("./responseHelper");

function checkRole(requiredRoles) {
    return (req, res, next) => {
      const userRole = req.user.role; // roles from JWT payload
  
      if (!requiredRoles.some(role => role == userRole)) {
        return error(res, CONSTANTS.CODE.UNAUTHORIZED, CONSTANTS.MESSAGE.UNAUTHORIZED);
      }
  
      next();
    };
  };  

module.exports = checkRole;