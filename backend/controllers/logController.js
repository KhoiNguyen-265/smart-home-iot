const { getPool } = require('../config/db');

async function getLogs(req, res) {
  try {
    const pool = getPool();
    // Lấy 100 log mới nhất
    const [logs] = await pool.query('SELECT id, action, triggered_by, created_at FROM action_logs ORDER BY created_at DESC LIMIT 100');
    return res.status(200).json(logs);
  } catch (error) {
    console.error('[Log Controller getLogs Error]:', error);
    return res.status(500).json({ message: 'Lỗi server khi lấy danh sách lịch sử hoạt động.' });
  }
}

module.exports = {
  getLogs
};
