# IoT SmartHome Security System 🏠🔒

Dự án Hệ thống An ninh và Giám sát Thiết bị SmartHome tích hợp IoT. Hệ thống cho phép người dùng điều khiển thiết bị (đèn), chuyển đổi chế độ hoạt động (Thủ công, Tự động, Bảo vệ), nhận cảnh báo đột nhập thời gian thực qua WebSocket, và ghi nhận toàn bộ lịch sử hoạt động vào Cơ sở dữ liệu.

---

## 🛠️ Công Nghệ Sử Dụng

### 1. Backend:
* **Runtime:** Node.js
* **Framework:** Express
* **Real-time:** Socket.io (Hỗ trợ đẩy sự kiện cảnh báo và đồng bộ trạng thái tức thì)
* **Cơ sở dữ liệu:** MySQL (sử dụng thư viện `mysql2` hỗ trợ Pool Connection)
* **Xác thực bảo mật:** 
  * JSON Web Token (JWT) cho các phiên kết nối của Web Client (bao gồm cả HTTP và Socket.io handshake).
  * API Key (`x-api-key`) cho phần cứng ESP32.
  * Mã hóa mật khẩu: `bcryptjs`.

### 2. Frontend:
* **Framework:** React.js (Vite)
* **Giao diện & Styling:** Tailwind CSS + Lucide Icons (Hỗ trợ đầy đủ Chế độ Sáng/Tối - Light/Dark Cyberpunk theme).
* **Quản lý Real-time:** Socket.io-client.

---

## 📂 Cấu Trúc Thư Mục Dự Án

```text
btl-iot/
├── backend/
│   ├── config/             # Cấu hình kết nối MySQL Database
│   ├── controllers/        # Xử lý logic API (Auth, Device, Logs, Hardware)
│   ├── middlewares/        # Middleware xác thực JWT (Web) và API Key (ESP32)
│   ├── models/             # Khởi tạo Schema Database & Seed dữ liệu mẫu
│   ├── routes/             # Định nghĩa các tuyến đường API
│   ├── .env                # Biến môi trường của Backend (Cấu hình DB, Port, Secret key)
│   ├── api_tests.http      # File test nhanh API bằng REST Client trên VS Code
│   ├── server.js           # File khởi chạy chính của Server
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/     # Các Component UI (Header, LightCard, ModeCard, LogTable, AlertModal)
    │   ├── pages/          # Các trang chính (Home/Dashboard, Login)
    │   ├── routes/         # Cấu hình Router React (AppRoutes.jsx)
    │   ├── styles/         # CSS Global & Thiết kế Cyberpunk theme
    │   ├── App.jsx         # Quản lý State chung & Kết nối Socket.io client
    │   └── main.jsx
    ├── index.html
    └── package.json
```

---

## ⚙️ Các Chế Độ Hoạt Động Của Hệ Thống

1. **Chế độ Thủ công (MANUAL):**
   * Người dùng có thể bật/tắt thiết bị đèn tự do từ giao diện Web.
   * Cảm biến chuyển động PIR từ ESP32 chỉ gửi dữ liệu ghi nhận chứ không tự động thay đổi trạng thái đèn.
2. **Chế độ Tự động (AUTO):**
   * Đèn tự động **Bật** khi phát hiện chuyển động (PIR = 1).
   * Đèn tự động **Tắt** sau khi không còn phát hiện chuyển động nữa (PIR = 0).
3. **Chế độ Bảo vệ (SECURITY):**
   * Khi phát hiện chuyển động đột nhập (PIR = 1):
     * Còi báo động kích hoạt tức thì.
     * Màn hình Web Client nhấp nháy đỏ khẩn cấp và hiển thị Modal cảnh báo.
     * Còi báo động chỉ tắt khi người dùng nhấn nút **"Tắt báo động"** (Clear Alert) trên giao diện Web (yêu cầu quyền Admin đã xác thực).

---

## 🚀 Hướng Dẫn Cài Đặt Và Chạy Từ Đầu

### Bước 1: Chuẩn bị Cơ sở dữ liệu MySQL
1. Khởi động MySQL Server của bạn (qua XAMPP, Laragon, hoặc MySQL Service cài trực tiếp trên máy).
2. Tạo một cơ sở dữ liệu trống tên là: **`iot_smarthome`**.
   * *Lưu ý:* Bạn chỉ cần tạo tên database, cấu trúc các bảng bên trong (`users`, `device_config`, `action_logs`) sẽ tự động được khởi tạo hoàn toàn khi Server Backend chạy lần đầu tiên.

### Bước 2: Cấu hình và Chạy Backend
1. Di chuyển vào thư mục `backend`:
   ```bash
   cd backend
   ```
2. Cài đặt các thư viện cần thiết:
   ```bash
   npm install
   ```
3. Tạo file cấu hình môi trường `.env`:
   * Tạo một file tên là `.env` nằm trực tiếp trong thư mục `/backend` (nếu chưa có).
   * Điền thông tin kết nối DB của bạn tương ứng:
     ```env
     PORT=5000
     DB_HOST=localhost
     DB_PORT=3306
     DB_USER=root
     DB_PASSWORD=
     DB_NAME=iot_smarthome
     JWT_SECRET=super_secret_jwt_key_123_smarthome
     ESP32_API_KEY=esp32_secret_api_key_secure_xyz
     ```
4. Khởi chạy Server ở chế độ nhà phát triển (Sử dụng Nodemon tự động reload):
   ```bash
   npm run dev
   ```
   * *Khi chạy thành công, màn hình console sẽ hiện dòng chữ:*
     ```text
     [Database] Đã kết nối và sẵn sàng sử dụng database: "iot_smarthome"
     [Database] Khởi tạo cấu trúc bảng dữ liệu thành công.
     [Database] Seed thành công tài khoản Admin mặc định: admin / password123
     [Database] Seed thành công thiết bị mặc định: "Đèn phòng khách"
     [Server] Đang chạy tại cổng: 5000
     ```

### Bước 3: Cấu hình và Chạy Frontend (Web UI)
1. Mở một terminal mới và di chuyển vào thư mục `frontend`:
   ```bash
   cd frontend
   ```
2. Cài đặt các thư viện phụ thuộc:
   ```bash
   npm install
   ```
3. Khởi chạy Web Server cục bộ ở chế độ phát triển (Vite):
   ```bash
   npm run dev
   ```
4. Truy cập giao diện Web qua trình duyệt:
   * Địa chỉ mặc định: [http://localhost:5173](http://localhost:5173)

---

## 🔒 Tài Khoản Đăng Nhập Mặc Định

Hệ thống đã tự động tạo sẵn tài khoản quản trị khi khởi chạy DB lần đầu:
* **Tên đăng nhập (Username):** `admin`
* **Mật khẩu (Password):** `password123`
* **Vai trò (Role):** `admin`

---

## 📡 Tài Liệu API & Cách Chạy Thử (Testing)

Bạn có thể chạy thử toàn bộ các đầu API của dự án một cách trực quan ngay trong VS Code bằng cách:
1. Cài đặt extension **REST Client** (của tác giả *Huachao Mao*) trên VS Code.
2. Mở file `backend/api_tests.http` (xem [api_tests.http](file:///e:/IoT/btl-iot/backend/api_tests.http)).
3. Nhấn vào liên kết **Send Request** nằm ngay phía trên mỗi API để gọi thử, xem kết quả JSON trả về cũng như kiểm tra cơ chế phân quyền JWT.

### Danh sách API chính:
* **Đăng nhập:** `POST /api/auth/login` (Trả về JWT token)
* **Lấy trạng thái đèn:** `GET /api/device/status` (Yêu cầu JWT Token)
* **Bật/Tắt đèn:** `POST /api/device/toggle` (Yêu cầu JWT Token)
* **Thay đổi chế độ:** `POST /api/device/mode` (Yêu cầu JWT Token)
* **Xem lịch sử log:** `GET /api/logs` (Yêu cầu JWT Token)
* **Đồng bộ ESP32:** `GET /api/hardware/sync` (Yêu cầu API Key `x-api-key`)
* **Gửi dữ liệu cảm biến (PIR):** `POST /api/hardware/sensor` (Yêu cầu API Key `x-api-key`)
