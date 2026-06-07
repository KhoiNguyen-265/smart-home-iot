const jwt = require('jsonwebtoken');
require('dotenv').config();

// Middleware xác thực JWT dành cho Web Client
function userAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ message: 'Không tìm thấy Token xác thực. Vui lòng đăng nhập.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_jwt_key_123_smarthome');
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Token không hợp lệ hoặc đã hết hạn.' });
  }
}

// Middleware xác thực JWT dành cho ESP32 Hardware
function hardwareAuth(req, res, next) {
  const apiKeyHeader = req.headers['x-api-key'];
  const apiKeyQuery = req.query.api_key;
  const validApiKey = process.env.ESP32_API_KEY || 'esp32_secret_api_key_secure_xyz';

  if (apiKeyHeader === validApiKey || apiKeyQuery === validApiKey) {
    next();
  } else {
    return res.status(401).json({ message: 'Không có quyền truy cập. API Key không hợp lệ.' });
  }
}

// Middleware xác thực JWT dành cho Socket.io
function socketAuth(socket, next) {
  const token = socket.handshake.auth?.token;

  if (!token) {
    return next(new Error('Không tìm thấy Token xác thực.'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_jwt_key_123_smarthome');
    socket.user = decoded;
    next();
  } catch (error) {
    return next(new Error('Token không hợp lệ hoặc đã hết hạn.'));
  }
}

module.exports = {
  userAuth,
  hardwareAuth,
  socketAuth
};
