export function notFoundHandler(request, response) {
  response.status(404).json({
    success: false,
    message: `Route not found: ${request.method} ${request.originalUrl}`
  });
}

export function globalErrorHandler(error, request, response, next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Internal server error';

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(error.errors)[0]?.message || 'Validation failed.';
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'A duplicate record already exists.';
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'A valid resource ID is required.';
  }

  if (statusCode === 500) {
    console.error('[ERROR]', error);
  }

  response.status(statusCode).json({ success: false, message });
}
