const CONSTANTS = require("../utils/constants");
const { error } = require("../utils/responseHelper");

module.exports = (err, req, res, next) => {
    console.error(err.stack);
    if(err.message){
      error(res, CONSTANTS.CODE.ERROR, err.message);
    }
    else{
      error(res, CONSTANTS.CODE.ERROR, 'Something went wrong');
    }
  };
  