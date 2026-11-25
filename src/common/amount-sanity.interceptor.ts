import { BadRequestException, CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';

/**
 * Server-side safety net for money fields. A negative or non-numeric amount is never valid, but nothing on the
 * server checked it (only the browser).
 * AMOUNT_CHECK=off | warn (default, log only - behaviour unchanged) | enforce (HTTP 400)
 */
const AMOUNT_KEYS = new Set([
  'ITEM_COST', 'TRAN_AMOUNT', 'APPROX_EXPENDITURE', 'ACTUAL_EXPENDITURE', 'DEPOSIT_AMOUNT', 'ALLOWANCE_AMOUNT',
  'ITEM_SANC_COST', 'ITEM_SANC_COST_TOTAL', 'SANCTION_YEAR_AMOUNT', 'TOTAL_SANCTION_AMT', 'TOTAL_PAYMENT', 'FELLOWSHIP',
]);

@Injectable()
export class AmountSanityInterceptor implements NestInterceptor {
  private readonly logger = new Logger('AmountSanity');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const mode = process.env.AMOUNT_CHECK || 'warn';
    const req = context.switchToHttp().getRequest();
    if (mode !== 'off' && req && ['POST', 'PUT', 'PATCH'].includes(req.method) && req.body && typeof req.body === 'object') {
      const bad: string[] = [];
      this.scan(req.body, '', bad, 0);
      if (bad.length) {
        this.logger.warn(`${req.method} ${req.url}: invalid amount(s): ${bad.slice(0, 5).join(', ')}`);
        if (mode === 'enforce') {
          throw new BadRequestException('Invalid amount: ' + bad[0]);
        }
      }
    }
    return next.handle();
  }

  private scan(node: any, path: string, bad: string[], depth: number) {
    if (depth > 6 || node == null || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach((x, i) => this.scan(x, `${path}[${i}]`, bad, depth + 1));
      return;
    }
    for (const key of Object.keys(node)) {
      const v = node[key];
      if (AMOUNT_KEYS.has(key)) {
        if (v === null || v === undefined || v === '') continue; // empty is allowed (optional fields)
        const n = Number(typeof v === 'string' ? v.replace(/,/g, '') : v);
        if (!Number.isFinite(n) || n < 0) bad.push(`${path}${key}=${String(v).slice(0, 20)}`);
      } else if (v && typeof v === 'object') {
        this.scan(v, `${path}${key}.`, bad, depth + 1);
      }
    }
  }
}
