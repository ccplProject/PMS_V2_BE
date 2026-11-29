const { Client } = require('./node_modules/pg');
const client = new Client({
  user: 'postgres',
  password: 'postgre',
  host: 'localhost',
  database: 'PMS-Test',
  port: 5432
});

async function main() {
  await client.connect();
  const res = await client.query('SELECT "TRAN_NO", "ITEM_TYPE", "ITEM_HEAD_CODE", "ITEM_SUB_HEAD_CODE" FROM "trnpmsproposalpsanctionbudget" WHERE "TRAN_NO" = 3');
  console.log('Sanction rows for 3:', res.rows);
  await client.end();
}
main().catch(err => { console.error(err); process.exit(1); });
