const { getPool } = require('../config/db');

// Lưu trữ thời điểm polling cuối cùng trong bộ nhớ để theo dõi trạng thái online
let lastPollTime = 0;
let onlineTimeoutCheckRunning = false;

// Hàm kiểm tra định kỳ xem ESP32 có bị mất kết nối (mất polling) hay không
function startOnlineStatusChecker(io) {
  if (onlineTimeoutCheckRunning) return;
  onlineTimeoutCheckRunning = true;

  setInterval(async () => {
    // Nếu quá 8 giây chưa có request sync nào từ ESP32, coi như thiết bị offline
    if (lastPollTime > 0 && Date.now() - lastPollTime > 8000) {
      try {
        const pool = getPool();
        const [devices] = await pool.query('SELECT is_online, status, mode FROM device_config WHERE id = 1');
        
        if (devices.length > 0 && devices[0].is_online === 1) {
          await pool.query('UPDATE device_config SET is_online = 0 WHERE id = 1');
          console.log('[Hardware] ESP32 mất kết nối (Offline).');

          // Thông báo cho Web client
          if (io) {
            io.emit('device_status_update', {
              status: devices[0].status,
              mode: devices[0].mode,
              is_online: false
            });
          }
        }
        lastPollTime = 0; // Reset
      } catch (error) {
        console.error('[Checker] Lỗi cập nhật trạng thái offline:', error.message);
      }
    }
  }, 4000);
}

// ESP32 gọi liên tục để đồng bộ trạng thái (HTTP GET Polling)
async function syncDevice(req, res) {
  try {
    const pool = getPool();
    lastPollTime = Date.now();

    // Lấy cấu hình hiện tại
    const [devices] = await pool.query('SELECT status, mode, is_online FROM device_config WHERE id = 1');
    if (devices.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy thiết bị.' });
    }

    const device = devices[0];
    const io = req.app.get('io');

    // Nếu trước đó đang offline, cập nhật thành online và thông báo lên Web client
    if (device.is_online === 0) {
      await pool.query('UPDATE device_config SET is_online = 1 WHERE id = 1');
      console.log('[Hardware] ESP32 đã kết nối (Online).');
      
      if (io) {
        io.emit('device_status_update', {
          status: device.status,
          mode: device.mode,
          is_online: true
        });
      }
    }

    // Kích hoạt checker nếu chưa chạy
    if (io) {
      startOnlineStatusChecker(io);
    }

    return res.status(200).json({
      led_status: device.status,
      mode: device.mode
    });
  } catch (error) {
    console.error('[Hardware Controller syncDevice Error]:', error);
    return res.status(500).json({ message: 'Lỗi server khi đồng bộ thiết bị.' });
  }
}

// ESP32 gửi dữ liệu khi phát hiện chuyển động (HTTP POST)
async function sensorTrigger(req, res) {
  const { sensor, motion_detected } = req.body;

  if (sensor !== 'PIR' || (motion_detected !== 0 && motion_detected !== 1)) {
    return res.status(400).json({ message: 'Dữ liệu cảm biến không hợp lệ.' });
  }

  try {
    const pool = getPool();
    const [devices] = await pool.query('SELECT status, mode, is_online FROM device_config WHERE id = 1');
    if (devices.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy thiết bị.' });
    }

    const device = devices[0];
    const io = req.app.get('io');
    const timestamp = new Date().toISOString();

    // Cập nhật thời gian nhận tín hiệu từ phần cứng để tránh bị coi là offline
    lastPollTime = Date.now();

    // 1. Chế độ BẢO VỆ (SECURITY)
    if (device.mode === 'SECURITY') {
      if (motion_detected === 1) {
        // Ghi log cảnh báo đột nhập
        const actionText = 'CẢNH BÁO: Phát hiện đột nhập!';
        const sourceText = 'Cảm biến PIR';
        await pool.query('INSERT INTO action_logs (action, triggered_by) VALUES (?, ?)', [actionText, sourceText]);

        // Broadcast sự kiện cảnh báo đỏ nhấp nháy cho Web client qua Socket.io
        if (io) {
          io.emit('alert_trigger', {
            message: 'CẢNH BÁO: Phát hiện đột nhập trong khu vực!',
            timestamp: timestamp
          });
        }
        return res.status(200).json({ message: 'Đã kích hoạt còi báo động khẩn cấp!' });
      }
    }

    // 2. Chế độ TỰ ĐỘNG (AUTO)
    if (device.mode === 'AUTO') {
      const currentLightStatus = device.status;
      let newLightStatus = currentLightStatus;
      let actionText = '';

      if (motion_detected === 1 && currentLightStatus === 0) {
        newLightStatus = 1;
        actionText = 'Tự động bật đèn (Phát hiện chuyển động)';
      } else if (motion_detected === 0 && currentLightStatus === 1) {
        newLightStatus = 0;
        actionText = 'Tự động tắt đèn (Không có chuyển động)';
      }

      if (newLightStatus !== currentLightStatus) {
        await pool.query('UPDATE device_config SET status = ? WHERE id = 1', [newLightStatus]);
        await pool.query('INSERT INTO action_logs (action, triggered_by) VALUES (?, ?)', [actionText, 'Cảm biến PIR']);

        if (io) {
          io.emit('device_status_update', {
            status: newLightStatus,
            mode: 'AUTO',
            is_online: true
          });
        }
      }
      return res.status(200).json({ message: 'Đã cập nhật trạng thái tự động thành công.' });
    }

    // 3. Chế độ THỦ CÔNG (MANUAL)
    return res.status(200).json({ message: 'Đã ghi nhận dữ liệu cảm biến (Hệ thống ở chế độ MANUAL).' });
  } catch (error) {
    console.error('[Hardware Controller sensorTrigger Error]:', error);
    return res.status(500).json({ message: 'Lỗi server khi xử lý cảm biến.' });
  }
}

module.exports = {
  syncDevice,
  sensorTrigger
};
