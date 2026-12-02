import bcrypt from 'bcrypt';

export const hashPassword = (password) => bcrypt.hash(password, 12);
export const comparePassword = (password, passwordHash) => bcrypt.compare(password, passwordHash);
export const validPassword = (value) =>
  typeof value === 'string' && value.length >= 8 && Buffer.byteLength(value, 'utf8') <= 72;
