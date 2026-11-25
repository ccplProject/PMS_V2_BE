import 'dotenv/config';
// OLD: export const jwtConstants = { secret: 'secretKey' };
// NEW: secret comes from .env (JWT_SECRET). Falls back to the old value so existing sessions keep working
// until you set JWT_SECRET (changing it logs every user out once - recommended).
export const jwtConstants = {
  secret: process.env.JWT_SECRET || 'secretKey',
};
