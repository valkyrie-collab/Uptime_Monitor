class AppError extends Error {
  constructor(msg, status_code) { 
    super(msg); 
    this.status_code = status_code; 
  }
}

module.exports = AppError;