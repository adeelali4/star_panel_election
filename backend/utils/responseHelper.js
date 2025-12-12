const CONSTANTS = require("./constants");

module.exports = {
  /**
   * Flexible success handler:
   * - success(res, data)
   * - success(res, message, data)
   */
  success(res, arg1, arg2) {
    let message = CONSTANTS.MESSAGE.SUCCESS;
    let data = arg1;

    if (arg2 !== undefined) {
      message = arg1;
      data = arg2;
    }

    return res.json({
      code: CONSTANTS.CODE.SUCCESS,
      message,
      data
    });
  },

  /**
   * Flexible error handler:
   * - error(res)
   * - error(res, message)
   * - error(res, code, message)
   * - error(res, code, message, statusCode)
   */
  error(res, code, message, statusCode) {
    // Default fallbacks
    const finalCode = code ?? CONSTANTS.CODE.ERROR;
    const finalMessage =
      (statusCode === undefined && typeof code === "string" && message === undefined)
        ? code // case: error(res, message)
        : message ?? CONSTANTS.MESSAGE.ERROR;
    const finalStatus = statusCode ?? 500;

    return res.status(finalStatus).json({
      code: finalCode,
      message: finalMessage
    });
  }

};