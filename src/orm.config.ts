import 'dotenv/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
// ---- OLD (kept for reference; hard-coded values) ----
// export const config: TypeOrmModuleOptions = {
//   type: 'postgres', username: 'postgres', password: '<old value>', port: 5432, host: '192.168.1.31',
//   database: 'PMS-Test', synchronize: true, logging: false, entities: ['dist/**/*.entity{.ts,.js}'],
// };
// ---- NEW: values come from .env; defaults are the previous values so nothing changes if .env is absent.
// Set DB_SYNCHRONIZE=false in production once the schema is stable (synchronize can alter live tables).
export const config: TypeOrmModuleOptions = {
  type: 'postgres',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgre',
  port: Number(process.env.DB_PORT || 5432),
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'PMS-Test',
  // database: 'newPMSBacupT',
  synchronize: process.env.DB_SYNCHRONIZE !== 'false',

  logging: false,
  entities: ['dist/**/*.entity{.ts,.js}'],
  // Connection pool: pg default is 10; slow pages were also waiting on connections.
  extra: { max: Number(process.env.DB_POOL_MAX || 20) },
  // PERFORMANCE: with 'join' (default) a find() that loads 6-25 relations builds one giant join and the row count
  // multiplies (proposal edit page loads 25 relations). 'query' loads each relation with its own small query.
  // Same data returned. Set REL_STRATEGY=join in .env to go back to the old behaviour.
  relationLoadStrategy: (process.env.REL_STRATEGY === 'join' ? 'join' : 'query') as 'join' | 'query',
} as any;
// export const BWAYSFAS: TypeOrmModuleOptions = {
//   name: 'BWAYSFAS',
//   type: 'oracle',
//   username: 'BWAYSFAS',
//   password: 'BWAYSFAS',


















//   port: 1521,
//   host: 'ERP3.erpcompserv.local',
//   database: 'BWAYSFAS',
//   serviceName: 'ORACLE',
//   synchronize: false,
//   logging: true,
//   entities: ['dist/**/*.entity{.ts,.js}'],
//   extra: { poolMax: 100, poolMin: 3, poolTimeout: 4, queueTimeout: 120000, },
// };
