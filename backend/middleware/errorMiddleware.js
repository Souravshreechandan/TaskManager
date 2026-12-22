
function errorMiddleware(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";

  // Duplicate email error
  if (err.code === 11000) {
    statusCode = 409;
    message = "Email already registered";
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ");
  }

  // Invalid MongoDB ID
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID format";
  }

  // Invalid JSON body
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    statusCode = 400;
    message = "Invalid JSON request body";
  }

  // Log server errors
  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    message:
      statusCode >= 500
        ? "Something went wrong. Please try again later."
        : message,
  });
}

module.exports = errorMiddleware;
