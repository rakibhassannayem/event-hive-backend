export const createError = (statusCode: number, message: string): Error => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};
