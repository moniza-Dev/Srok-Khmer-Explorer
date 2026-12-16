import oracledb from 'oracledb';
import { env } from './env';

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
oracledb.fetchAsString = [oracledb.CLOB];

let pool: oracledb.Pool | null = null;

export async function initPool(): Promise<void> {
  pool = await oracledb.createPool({
    user: env.dbUser,
    password: env.dbPassword,
    connectString: env.dbConnectString,
    poolMin: 1,
    poolMax: 10,
    poolIncrement: 1,
  });
}

export async function closePool(): Promise<void> {
  if (!pool) return;
  await pool.close(10);
  pool = null;
}

function getPool(): oracledb.Pool {
  if (!pool) throw new Error('Database pool has not been initialised');
  return pool;
}

function bindsOf(binds: Record<string, unknown>): oracledb.BindParameters {
  return binds as oracledb.BindParameters;
}

export async function query<T>(sql: string, binds: Record<string, unknown> = {}): Promise<T[]> {
  const connection = await getPool().getConnection();
  try {
    const result = await connection.execute(sql, bindsOf(binds), {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });
    return normalizeKeys((result.rows ?? []) as Array<Record<string, unknown>>) as T[];
  } finally {
    await connection.close();
  }
}

// Oracle upper-cases unquoted aliases; callers and the API contract use lower camelCase.
function normalizeKeys(rows: Array<Record<string, unknown>>): Array<Record<string, unknown>> {
  return rows.map((row) => {
    const normalized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(row)) {
      normalized[/^[A-Z][A-Z0-9_]*$/.test(key) ? key.toLowerCase() : key] = value;
    }
    return normalized;
  });
}

export async function execute(sql: string, binds: Record<string, unknown> = {}): Promise<number> {
  const connection = await getPool().getConnection();
  try {
    const result = await connection.execute(sql, bindsOf(binds), { autoCommit: true });
    return result.rowsAffected ?? 0;
  } finally {
    await connection.close();
  }
}

export async function insertReturningId(
  sql: string,
  binds: Record<string, unknown>,
): Promise<number> {
  const connection = await getPool().getConnection();
  try {
    const result = await connection.execute(
      sql,
      { ...binds, id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } } as oracledb.BindParameters,
      { autoCommit: true },
    );
    const outBinds = result.outBinds as { id: number[] };
    return outBinds.id[0];
  } finally {
    await connection.close();
  }
}

export async function withTransaction<T>(
  work: (connection: oracledb.Connection) => Promise<T>,
): Promise<T> {
  const connection = await getPool().getConnection();
  try {
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    await connection.close();
  }
}
