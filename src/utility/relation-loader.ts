import { In } from 'typeorm';

/**
 * Loads many relations of proposals WITHOUT one giant JOIN.
 *
 * A single find() with 20-30 one-to-many relations joins them all at once, and the rows multiply
 * (channel x travel x item x bills x attachments ...). A project with a few dozen records then produces millions of rows and the
 * server dies with "JavaScript heap out of memory". Here the base rows are read first and every relation (together with its nested
 * relations, e.g. 'itemTran' + 'itemTran.ItemPermission') is read by its own small query and attached to the rows.
 * The resulting objects have the same shape as with the single find().
 */
export async function loadRelationsOneByOne(repo: any, entities: any[], relations: string[], key = 'TRAN_NO'): Promise<void> {
  if (!entities || !entities.length || !relations || !relations.length) return;
  const ids = entities.map((e: any) => e[key]);
  const groups = new Map<string, string[]>();
  for (const rel of relations) {
    const top = rel.split('.')[0];
    if (!groups.has(top)) groups.set(top, []);
    groups.get(top).push(rel);
  }
  for (const [top, rels] of groups) {
    const rows: any[] = await repo.find({ where: { [key]: In(ids) } as any, relations: rels });
    const byKey = new Map<any, any>(rows.map((r: any) => [Number(r[key]), r[top]]));
    const meta = repo.metadata && repo.metadata.findRelationWithPropertyPath ? repo.metadata.findRelationWithPropertyPath(top) : null;
    const empty: any = meta && !(meta.isOneToMany || meta.isManyToMany) ? null : [];
    entities.forEach((e: any) => {
      e[top] = byKey.has(Number(e[key])) ? byKey.get(Number(e[key])) : empty;
    });
  }
}
