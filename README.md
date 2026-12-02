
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
- Database name: tour_db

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
- Booking Service sử dụng Microsoft SQL Server.
- Booking Service dùng Windows Authentication; tài khoản Windows đang chạy ứng dụng phải được cấp quyền trên database `traveltour_booking_db` (bao gồm quyền tạo/cập nhật bảng).
- Lệnh Maven tự tải SQL Server authentication DLL x64 cần thiết. Khi chạy bằng cách khác từ thư mục gốc, JVM cần `-Djava.library.path=backend\booking-service\target\native`.
- File `.env` không được đưa lên Git. Tạo database `traveltour_booking_db` trong SQL Server trước khi chạy service.

## 7. REST API (Lab 02)

Mỗi service cung cấp CRUD JSON độc lập:

| Service | Base URL | Endpoints |
|---|---|---|
| Tour Service | `http://localhost:8081` | `GET/POST /api/tours`, `GET/PUT/DELETE /api/tours/{id}` |
| Booking Service | `http://localhost:8082` | `GET/POST /api/bookings`, `GET/PUT/DELETE /api/bookings/{id}` |

- `POST` trả về `201 Created`.
- `GET` và `PUT` trả về `200 OK`.
- `DELETE` trả về `204 No Content`.
- ID không tồn tại trả về `404 Not Found`; dữ liệu không hợp lệ trả về `400 Bad Request`.
- `Booking.tourId` là mã tham chiếu tới Tour Service, không phải khóa ngoại giữa hai cơ sở dữ liệu. Việc xác thực liên service sẽ được bổ sung ở Lab 03.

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
  "travelDate": "2026-12-20",
  "totalPrice": 5000000.00,
  "status": "PENDING"
}
```

Có thể kiểm thử các endpoint trên bằng Postman, lần lượt gửi `POST`, `GET`, `PUT` và `DELETE` tới từng service. Việc khởi động ứng dụng cần database tương ứng đang hoạt động và được cấu hình trong `application.properties`.
