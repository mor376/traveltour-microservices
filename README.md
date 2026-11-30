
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
.\mvnw.cmd spring-boot:run
```

## 6. Cơ sở dữ liệu
- Tour Service sử dụng MySQL.
- Booking Service sử dụng Microsoft SQL Server.
