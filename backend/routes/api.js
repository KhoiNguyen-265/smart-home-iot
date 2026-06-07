const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const deviceController = require('../controllers/deviceController');
const logController = require('../controllers/logController');
const hardwareController = require('../controllers/hardwareController');

const { userAuth, hardwareAuth } = require('../middlewares/auth');

// --- CÁC ENDPOINT CHO USER (WEB FRONTEND) ---

// Đăng nhập
router.post('/auth/login', authController.login);

// Lấy trạng thái thiết bị (Đèn, Chế độ, Online)
router.get('/device/status', userAuth, deviceController.getStatus);

// Bật/tắt đèn từ giao diện Web
router.post('/device/toggle', userAuth, deviceController.toggleDevice);

// Chuyển đổi chế độ hoạt động
router.post('/device/mode', userAuth, deviceController.changeMode);

// Lấy lịch sử hoạt động
router.get('/logs', userAuth, logController.getLogs);


// --- CÁC ENDPOINT CHO ESP32 HARDWARE ---

// ESP32 gọi liên tục để lấy trạng thái đèn (Polling)
router.get('/hardware/sync', hardwareAuth, hardwareController.syncDevice);

// ESP32 gửi dữ liệu khi phát hiện chuyển động
router.post('/hardware/sensor', hardwareAuth, hardwareController.sensorTrigger);

module.exports = router;
