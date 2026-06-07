const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const { initDb, getPool } = require('./config/db');
const initSchema = require('./models/initSchema');
const apiRoutes = require('./routes/api');
const { socketAuth } = require('./middlewares/auth');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Lưu trữ instance io vào Express app để sử dụng trong các controllers
app.set('io', io);

// Cấu hình Middlewares
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-KEY']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Định tuyến API
app.use('/api', apiRoutes);

// Route kiểm tra trạng thái Server
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'SmartHome Security Server is running with Socket.io' });
});

// Cấu hình WebSocket Events
io.use(socketAuth);

io.on('connection', (socket) => {
  console.log(`[WebSocket] Client kết nối thành công: ${socket.id} (User: ${socket.user.username})`);

  // Lắng nghe sự kiện tắt cảnh báo đột nhập từ Web UI
  socket.on('clear_alert', async () => {
    try {
      const pool = getPool();
      const username = socket.user ? socket.user.username : 'Admin';

      // 1. Ghi log hoạt động tắt còi báo động vào Database
      await pool.query('INSERT INTO action_logs (action, triggered_by) VALUES (?, ?)', ['Tắt còi báo động', username]);
      console.log(`[WebSocket] Đã nhận lệnh clear_alert từ ${username}`);

      // 2. Phát lại sự kiện tắt còi báo động cho tất cả các Web client khác để ẩn modal
      io.emit('clear_alert_success', {
        message: 'Báo động đã được tắt.',
        cleared_by: username
      });
    } catch (error) {
      console.error('[WebSocket] Lỗi xử lý sự kiện clear_alert:', error.message);
    }
  });

  socket.on('disconnect', () => {
    console.log(`[WebSocket] Client ngắt kết nối: ${socket.id}`);
  });
});

// Middleware xử lý lỗi (Error Handler)
app.use((err, req, res, next) => {
  console.error('[Error Middleware]', err.stack);
  res.status(500).json({
    message: 'Đã xảy ra lỗi hệ thống phía server',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// Khởi chạy hệ thống (Triggering restart)
async function startServer() {
  try {
    // 1. Khởi tạo Database
    await initDb();
    await initSchema();

    // 2. Khởi động Socket.io & HTTP Server
    server.listen(PORT = process.env.PORT || 5000, () => {
      console.log(`[Server] Đang chạy tại cổng: ${PORT}`);
      console.log(`[Server] Endpoint kiểm tra: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('[Server] Lỗi không thể khởi động hệ thống:', error.message);
    process.exit(1);
  }
}

startServer();
