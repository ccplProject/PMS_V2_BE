const { Client } = require('pg');
const client = new Client({
  user: 'postgres',
  password: 'postgre',
  host: 'localhost',
  database: 'PMS-Test',
  port: 5432
});
async function run() {
  await client.connect();
  const prop = await client.query('SELECT "TRAN_NO", "PROJECT_TITLE", "USER_NAME", "NAME_OF_PI", "EMP_CODE" FROM "PROPOSAL" WHERE "PROJECT_TITLE" ILIKE  LIMIT 5', ['%ASSESSMENT OF PLANTS%']);
  console.log('Proposal:', prop.rows);
  if (prop.rows.length > 0) {
    const user = await client.query('SELECT "USER_NAME", "NAME", "ROLE_ID" FROM "USER_TABLE" WHERE "USER_NAME" =  OR "EMP_CODE" = ', [prop.rows[0].USER_NAME, prop.rows[0].EMP_CODE]);
    console.log('User:', user.rows);
  }
  await client.end();
}
run().catch(console.error);
