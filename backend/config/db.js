const mysql = require('mysql2/promise');
require('dotenv').config();

let pool;

async function initDb() {
  try {
    // Kết nối đến MySQL Server trước để tạo database nếu chưa tồn tại
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    const dbName = process.env.DB_NAME || 'iot_smarthome';
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    await connection.end();

    // Khởi tạo Connection Pool
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    console.log(`[Database] Đã kết nối và sẵn sàng sử dụng database: "${dbName}"`);
    return pool;
  } catch (error) {
    console.error('[Database] Lỗi khởi tạo cơ sở dữ liệu:', error.message);
    throw error;
  }
}

function getPool() {
  if (!pool) {
    throw new Error('Database pool chưa được khởi tạo. Hãy gọi initDb() trước.');
  }
  return pool;
}

module.exports = {
  initDb,
  getPool
};
