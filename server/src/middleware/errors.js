const databaseErrors = {
  ER_DUP_ENTRY: [409, 'That value already exists, or the action was already done.'],
  ER_ROW_IS_REFERENCED_2: [409, 'This record is in use and cannot be changed or deleted. Set it to inactive if possible.'],
  ER_NO_REFERENCED_ROW_2: [400, 'The selected related record does not exist.'],
};

export function errorHandler(error, req, res, next) {
  if (databaseErrors[error.code]) {
    const [status, message] = databaseErrors[error.code];
    return res.status(status).json({ message });
  }
  const status = error.status || 500;
  if (status === 500) console.error(error);
  res.status(status).json({
    message: status === 500 ? 'Something went wrong on the server.' : error.message,
  });
}
