export default class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }

  static badRequest(message = 'Invalid request.', errors) { return new ApiError(400, message, errors); }
  static unauthorized(message = 'Please log in.') { return new ApiError(401, message); }
  static forbidden(message = 'Access denied') {return new ApiError(403, message);  }
  static notFound(message = 'Not found.') { return new ApiError(404, message); }
  static conflict(message = 'That already exists.') { return new ApiError(409, message); }
}