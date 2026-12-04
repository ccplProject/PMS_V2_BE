import { EntityManager } from 'typeorm';

export const DEFAULT_RECURRING_HEAD = 'A.2.P.51';
export const DEFAULT_NON_RECURRING_HEAD = 'B.2.P.106';

export const normalizeItemType = (t: any): 'Recurring' | 'Non Recurring' =>
  /non[\s-]*rec/i.test(String(t || '')) ? 'Non Recurring' : 'Recurring';

/**
 * Default budget head for a scheme + item type.
 * Uses the admin configuration (table schemebudgethead); when nothing is configured it falls back to
 * A.2.P.51 (Recurring) / B.2.P.106 (Non Recurring), the previous hard-coded behaviour.
 */
export async function resolveDefaultBudgetHead(manager: EntityManager, schemeCode: any, itemType: any): Promise<string> {
  const type = normalizeItemType(itemType);
  const fallback = type === 'Non Recurring' ? DEFAULT_NON_RECURRING_HEAD : DEFAULT_RECURRING_HEAD;
  const scheme = Number(schemeCode);
  if (!Number.isFinite(scheme) || scheme <= 0) return fallback;
  try {
    const rows = await manager.query(
      'select "BUDGET_HEAD" from schemebudgethead where "SCHEME_CODE" = $1 and "ITEM_TYPE" = $2 limit 1',
      [scheme, type]
    );
    const val = String(rows?.[0]?.BUDGET_HEAD || '').trim();
    return val || fallback;
  } catch {
    return fallback;
  }
}
