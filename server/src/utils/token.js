import jwt from 'jsonwebtoken';

// A login lasts 8 hours.
export const createToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '8h' });
