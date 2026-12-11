
# TravelTour Microservices

## 1. Giới thiệu
TravelTour Microservices là dự án được xây dựng theo kiến trúc Microservices, gồm hai dịch vụ độc lập phục vụ hệ thống quản lý tour du lịch và đặt tour.

## 2. Công nghệ sử dụng
- Java 21
- Spring Boot
- Maven
- Spring Data JPA
- MySQL (XAMPP)
- Microsoft SQL Server

## 3. Cấu trúc dự án
```text
traveltour-microservices/
├── backend/
│   ├── tour-service/
│   └── booking-service/
├── frontend/
│   ├── admin/
│   └── client/
├── .gitignore
└── README.md
```

## 4. Các Microservice

### Tour Service
- Tên dịch vụ: tour-service
- Port: 8081
- Database: MySQL
- Database name: traveltour_tour_db

### Booking Service
- Tên dịch vụ: booking-service
- Port: 8082
- Database: SQL Server
- Database name: traveltour_booking_db

## 5. Cách chạy dự án

### Chạy Tour Service
```powershell
cd backend/tour-service
.\mvnw.cmd spring-boot:run
```

### Chạy Booking Service
```powershell
cd backend/booking-service
Copy-Item .env.example .env
.\mvnw.cmd spring-boot:run
```

## 6. Cơ sở dữ liệu
- Tour Service sử dụng MySQL.
- Tour Service sử dụng database `traveltour_tour_db`, gồm các bảng `categories`, `destinations`, `tours` và `tour_images`.
- Booking Service sử dụng Microsoft SQL Server.
- Booking Service sử dụng database `traveltour_booking_db`, gồm các bảng `bookings`, `booking_details` và `payments`.
- Booking Service dùng Windows Authentication; tài khoản Windows đang chạy ứng dụng phải được cấp quyền trên database `traveltour_booking_db` (bao gồm quyền tạo/cập nhật bảng).
- Lệnh Maven tự tải SQL Server authentication DLL x64 cần thiết. Khi chạy bằng cách khác từ thư mục gốc, JVM cần `-Djava.library.path=backend\booking-service\target\native`.
- File `.env` không được đưa lên Git. Tạo database `traveltour_booking_db` trong SQL Server trước khi chạy service.

## 7. REST API (Lab 02 & 03)

Mỗi service cung cấp CRUD JSON độc lập:

| Service | Base URL | Endpoints |
|---|---|---|
| Tour Service | `http://localhost:8081` | `GET/POST /api/tours`, `GET/PUT/DELETE /api/tours/{id}` |
| Booking Service | `http://localhost:8082` | `GET/POST /api/bookings`, `GET /api/bookings?email=...`, `GET/PUT/DELETE /api/bookings/{id}` |

- `POST` trả về `201 Created`.
- `GET` và `PUT` trả về `200 OK`.
- `DELETE` trả về `204 No Content`.
- ID không tồn tại trả về `404 Not Found`; dữ liệu không hợp lệ trả về `400 Bad Request`.
- Booking Service xác thực Tour qua RestClient. Khi tạo booking, service kiểm tra ngày đi, giữ chỗ và tính tổng tiền từ giá Tour; nếu lưu booking thất bại, service hoàn lại số ghế đã giữ.
- Khi xóa booking, số ghế được trả lại cho Tour Service. API cập nhật booking chỉ nhận thông tin khách và ngày đi; mã tour, số người, trạng thái và tổng tiền do hệ thống quản lý để bảo toàn số ghế.
- Client tra cứu booking bằng `GET /api/bookings?email=...`; Admin dùng `GET /api/bookings` để quản lý danh sách.
- `Booking.tourId` là mã tham chiếu tới Tour Service, không phải khóa ngoại giữa hai cơ sở dữ liệu.

Ví dụ body tạo tour:

```json
{
  "name": "Da Lat Discovery",
  "destination": "Da Lat",
  "description": "Three-day highland tour",
  "durationDays": 3,
  "price": 2500000.00,
  "availableSeats": 20,
  "startDate": "2026-12-20",
  "endDate": "2026-12-22"
}
```

Ví dụ body tạo booking:

```json
{
  "tourId": 1,
  "customerName": "Nguyen Van A",
  "customerEmail": "a@example.com",
  "customerPhone": "0900000000",
  "participantCount": 2,
  "travelDate": "2026-12-20"
}
```

## 8. Frontend (Lab 03)

Frontend React/Vite dùng chung cho Client và Admin, chạy tại `http://localhost:5173`:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

- Client: `/client` — xem tour, đặt tour, và tra cứu booking theo email đã nhập.
- Admin: `/admin` — CRUD tour, cập nhật thông tin khách/ngày đi và xóa booking (tự động trả ghế).
- Có thể cấu hình URL backend bằng cách sao chép `.env.example` thành `.env` trong thư mục `frontend`.
- Cả hai backend cho phép CORS từ `http://localhost:5173`.

## 9. RabbitMQ và xử lý bất đồng bộ (Lab 04)

Cài Erlang/OTP và RabbitMQ Server trên Windows, bật RabbitMQ Management Plugin và khởi động RabbitMQ trước khi chạy hai backend. Mặc định hai service kết nối tới `localhost:5672`; trang quản trị là `http://localhost:15672` (tài khoản mặc định `guest`/`guest`).

- Booking Service minh họa xử lý đồng bộ `POST /api/demo/order/synchronous`, `@Async` tại `POST /api/demo/order/async`, và gửi xác nhận qua RabbitMQ tại `POST /api/demo/order`.
- `POST /api/demo/message` nhận nội dung String; `POST /api/demo/email` nhận JSON có `recipient`, `subject`, `body`.
- Khi tạo booking, Booking Service giữ chỗ đồng bộ qua RestClient rồi phát `booking.created` dạng JSON sau khi transaction commit. Tour Service tiêu thụ event, lưu biên nhận idempotent và cho phép kiểm tra tại `GET /api/tours/{tourId}/booking-events`.
- Queue `booking.email.queue`, `booking.demo.string.queue` và `tour.booking.created.queue` được khai báo durable. Consumer mặc định chạy tuần tự với prefetch 1.
- Có thể cấu hình host/port/user/password bằng `RABBITMQ_HOST`, `RABBITMQ_PORT`, `RABBITMQ_USERNAME`, `RABBITMQ_PASSWORD`. Để tạm dừng consumers khi kiểm tra message tồn đọng, chạy service với `RABBITMQ_LISTENER_AUTO_STARTUP=false`; đặt `true` hoặc bỏ biến để bật lại.

Ví dụ gửi email JSON:

```json
{
  "recipient": "customer@example.com",
  "subject": "TravelTour order confirmation",
  "body": "Your order has been received."
}
```

Sau khi dừng consumers, gửi message qua các endpoint demo; queue durable sẽ giữ message để xử lý khi consumers hoạt động lại.

Kiểm tra frontend và backend:

```powershell
cd frontend
npm.cmd test
npm.cmd run build

cd ..\backend\tour-service
.\mvnw.cmd test

cd ..\booking-service
.\mvnw.cmd test
```

Việc khởi động ứng dụng cần database tương ứng đang hoạt động và được cấu hình trong `application.properties`.
