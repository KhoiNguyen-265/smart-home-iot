const { getPool } = require('../config/db');

// Lấy trạng thái thiết bị cho Web UI
async function getStatus(req, res) {
  try {
    const pool = getPool();
    const [devices] = await pool.query('SELECT status, mode, is_online FROM device_config WHERE id = 1');
    
    if (devices.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy cấu hình thiết bị.' });
    }

    const device = devices[0];
    return res.status(200).json({
      status: device.status,
      mode: device.mode,
      is_online: !!device.is_online
    });
  } catch (error) {
    console.error('[Device Controller getStatus Error]:', error);
    return res.status(500).json({ message: 'Lỗi server khi lấy trạng thái thiết bị.' });
  }
}

// Bật/tắt đèn từ Web UI
async function toggleDevice(req, res) {
  const { status } = req.body;
  
  if (status !== 0 && status !== 1) {
    return res.status(400).json({ message: 'Trạng thái status phải là 0 (Tắt) hoặc 1 (Bật).' });
  }

  try {
    const pool = getPool();
    const [devices] = await pool.query('SELECT mode, status FROM device_config WHERE id = 1');
    if (devices.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy thiết bị.' });
    }

    const currentDevice = devices[0];
    const username = req.user ? req.user.username : 'Admin';

    // Cập nhật trạng thái
    await pool.query('UPDATE device_config SET status = ? WHERE id = 1', [status]);

    // Ghi nhận lịch sử hoạt động
    const actionText = status === 1 ? 'Bật đèn phòng khách' : 'Tắt đèn phòng khách';
    await pool.query('INSERT INTO action_logs (action, triggered_by) VALUES (?, ?)', [actionText, username]);

    // Broadcast sự kiện qua Socket.io để cập nhật Realtime
    const io = req.app.get('io');
    if (io) {
      io.emit('device_status_update', {
        status: status,
        mode: currentDevice.mode
      });
    }

    return res.status(200).json({ message: 'Cập nhật trạng thái thành công' });
  } catch (error) {
    console.error('[Device Controller toggleDevice Error]:', error);
    return res.status(500).json({ message: 'Lỗi server khi cập nhật trạng thái thiết bị.' });
  }
}

// Thay đổi chế độ hoạt động từ Web UI
async function changeMode(req, res) {
  const { mode } = req.body;
  const validModes = ['MANUAL', 'AUTO', 'SECURITY'];

  if (!validModes.includes(mode)) {
    return res.status(400).json({ message: 'Chế độ mode không hợp lệ.' });
  }

  try {
    const pool = getPool();
    const [devices] = await pool.query('SELECT status FROM device_config WHERE id = 1');
    if (devices.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy thiết bị.' });
    }

    const currentDevice = devices[0];
    const username = req.user ? req.user.username : 'Admin';

    // Cập nhật chế độ
    await pool.query('UPDATE device_config SET mode = ? WHERE id = 1', [mode]);

    // Ghi nhận lịch sử hoạt động
    const actionText = `Chuyển sang chế độ ${mode}`;
    await pool.query('INSERT INTO action_logs (action, triggered_by) VALUES (?, ?)', [actionText, username]);

    // Broadcast sự kiện qua Socket.io
    const io = req.app.get('io');
    if (io) {
      io.emit('device_status_update', {
        status: currentDevice.status,
        mode: mode
      });
    }

    return res.status(200).json({ message: `Đã chuyển sang chế độ ${mode}` });
  } catch (error) {
    console.error('[Device Controller changeMode Error]:', error);
    return res.status(500).json({ message: 'Lỗi server khi chuyển chế độ hoạt động.' });
  }
}

module.exports = {
  getStatus,
  toggleDevice,
  changeMode
};
