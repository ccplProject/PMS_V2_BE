import { Logger } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { jwtConstants } from '../auth/constants';

/**
 * Protects the uploaded documents (/upload/...). Until now anybody who knew/guessed
 * upload/<TRAN_NO>/<timestamp>.pdf could download sanction letters, bills, receipts.
 * The browser opens these files in <iframe>/<img>/new tabs where no Authorization header can be sent, so the frontend
 * appends ?access_token=<jwt> to the link (see frontend shared/file-url.ts). A normal header also works.
 *
 * UPLOAD_AUTH=off     -> nothing (old behaviour)
 * UPLOAD_AUTH=warn    -> (default) allow, but log every request without a valid token  <- use this to find missed links
 * UPLOAD_AUTH=enforce -> 401 without a valid token
 */
const logger = new Logger('UploadAuth');
const seen = new Set<string>();

export function uploadAuthMiddleware(req: any, res: any, next: () => void) {
  const mode = process.env.UPLOAD_AUTH || 'warn';
  if (mode === 'off') return next();
  let token: string | undefined = req.query && req.query.access_token;
  const h = req.headers && req.headers.authorization;
  if (!token && h && /^Bearer /i.test(h)) token = h.slice(7);
  let ok = false;
  if (token) {
    try { jwt.verify(token, jwtConstants.secret); ok = true; } catch { ok = false; }
  }
  if (ok) return next();
  const path = String(req.originalUrl || req.url).split('?')[0];
  if (!seen.has(path) && seen.size < 500) { seen.add(path); logger.warn(`${mode === 'enforce' ? 'BLOCKED' : 'no token'}: ${path}`); }
  if (mode === 'enforce') return res.status(401).send('Unauthorized');
  return next();
}
