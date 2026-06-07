const bcrypt = require('bcryptjs');
const { getPool } = require('../config/db');

async function initSchema() {
  const pool = getPool();
  
  // 1. Tạo bảng users
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role ENUM('admin', 'user') DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 2. Tạo bảng device_config
  await pool.query(`
    CREATE TABLE IF NOT EXISTS device_config (
      id INT AUTO_INCREMENT PRIMARY KEY,
      device_name VARCHAR(100) NOT NULL,
      status TINYINT(1) DEFAULT 0,
      mode ENUM('MANUAL', 'AUTO', 'SECURITY') DEFAULT 'MANUAL',
      is_online TINYINT(1) DEFAULT 0,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 3. Tạo bảng action_logs
  await pool.query(`
    CREATE TABLE IF NOT EXISTS action_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      action VARCHAR(255) NOT NULL,
      triggered_by VARCHAR(100) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  console.log('[Database] Khởi tạo cấu trúc bảng dữ liệu thành công.');

  // Seed tài khoản Admin mặc định
  const [users] = await pool.query('SELECT * FROM users WHERE username = ?', ['admin']);
  if (users.length === 0) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);
    await pool.query('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', ['admin', hashedPassword, 'admin']);
    console.log('[Database] Seed thành công tài khoản Admin mặc định: admin / password123');
  }

  // Seed thiết bị mặc định
  const [devices] = await pool.query('SELECT * FROM device_config');
  if (devices.length === 0) {
    await pool.query('INSERT INTO device_config (device_name, status, mode, is_online) VALUES (?, ?, ?, ?)', [
      'Đèn phòng khách',
      0,
      'MANUAL',
      0
    ]);
    console.log('[Database] Seed thành công thiết bị mặc định: "Đèn phòng khách"');
  }
}

module.exports = initSchema;
