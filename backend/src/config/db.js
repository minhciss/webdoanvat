import mysql from 'mysql2/promise';
import { config } from './index.js';

/**
 * Pool kết nối MySQL (mysql2/promise) tới CSDL webdoanvat
 */
export const pool = mysql.createPool({
  host: config.db.host,
  port: Number(config.db.port) || 3306,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  dateStrings: true,
  timezone: '+07:00',
});

/**
 * Hàm thực thi câu truy vấn SQL có tham số hóa (Prepared Statement)
 */
export async function executeQuery(sql, params = [], connection = null) {
  const executor = connection || pool;
  const [rows] = await executor.execute(sql, params);
  return rows;
}

/**
 * Thực thi nghiệp vụ trong Transaction (BEGIN -> COMMIT / ROLLBACK)
 */
export async function withTransaction(workFn) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await workFn(connection);
    await connection.commit();
    return result;
  } catch (err) {
    try {
      await connection.rollback();
    } catch {
      // ignore rollback error
    }
    throw err;
  } finally {
    connection.release();
  }
}

/**
 * Kiểm tra trạng thái kết nối CSDL MySQL
 */
export async function checkDatabaseHealth() {
  try {
    await pool.query('SELECT 1 AS ok');
    return { connected: true, database: config.db.database };
  } catch (error) {
    return {
      connected: false,
      database: config.db.database,
      error: error.message,
    };
  }
}
