
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

function verifyUserToken(req, res, next) {
  const authorizationHeader = req.headers.authorization;

  if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authentication token is required"
    });
  }

  const loginToken = authorizationHeader.split(" ")[1];

  try {
    const decodedToken = jwt.verify(
      loginToken,
      process.env.JWT_SECRET,
      { algorithms: ["HS256"] }
    );

    if (!mongoose.isValidObjectId(decodedToken.userId)) {
      return res.status(401).json({
        message: "Invalid user ID"
      });
    }

    req.user = {
      userId: decodedToken.userId
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: error.name === "TokenExpiredError"
        ? "Session expired. Please login again"
        : "Invalid authentication token"
    });
  }
}

module.exports = verifyUserToken;
