require('dotenv').config();
const jwt = require('jsonwebtoken');
const { error } = require('./responseHelper');
const CONSTANTS = require('./constants');

function verifyToken(req, res, next) {
  const token = req.headers['authorization']?.split(' ')[1]; // Bearer <token>

  if (!token) {
    return error(res, CONSTANTS.CODE.FORBIDDEN, "Access denied");
  }

  jwt.verify(token, process.env.JWT_SECRET_KEY, (err, decoded) => {
    if (err) {
      return error(res, CONSTANTS.CODE.FORBIDDEN, "Invalid token");
    }

    req.user = decoded; // Attach user details to the request object
    next();
  });
}


module.exports = verifyToken;
