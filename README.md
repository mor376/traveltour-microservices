
# TravelTour Microservices

## 1. Giới thiệu
TravelTour Microservices là dự án được xây dựng theo kiến trúc Microservices, gồm bốn dịch vụ độc lập: quản lý tour, đặt tour, khách hàng và đánh giá.

- Sinh viên: Nguyen Tran Ngoc Thuong
- MSSV: 2124110088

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
│   ├── booking-service/
│   ├── customer-service/
│   └── review-service/
├── frontend/
│   ├── public/
│   └── src/
│       ├── layouts/
│       ├── pages/
│       │   ├── admin/
│       │   └── client/
│       ├── routes/
│       └── services/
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

### Customer Service
- Tên dịch vụ: customer-service
- Port: 8083
- Database: MySQL
- Database name: traveltour_customer_db

### Review Service
- Tên dịch vụ: review-service
- Port: 8084
- Database: MySQL
- Database name: traveltour_review_db

## 5. Cách chạy dự án

### Chạy Tour Service
```powershell
cd backend/tour-service
.\mvnw.cmd spring-boot:run
```

### Kết quả runtime Lab 06 đã xác minh

- Eureka Server `8761` hoạt động.
- Eureka đăng ký: API Gateway, Tour, Booking, Customer và Review.
- Config Server `8888` đọc cấu hình native từ `config-repo`.
- API Gateway `8080` gọi thành công Tour, Booking, Customer và Review.
- `GET /api/tours/message` qua Gateway trả `Welcome to Tour Service`.
- Hai Tour instance đã chạy tại `8081` và `8085` và cùng đăng ký tên `TOUR-SERVICE`.
- Dừng `8081` sau khi cache cập nhật, các request chuyển sang `8085`; `8081` có thể khởi động lại và hai instance trở lại.

### Chạy Booking Service
```powershell
cd backend/booking-service
Copy-Item .env.example .env
.\mvnw.cmd spring-boot:run
```

### Chạy Customer Service
```powershell
cd backend/customer-service
.\mvnw.cmd spring-boot:run
```

### Chạy Review Service
```powershell
cd backend/review-service
.\mvnw.cmd spring-boot:run
```

MySQL phải đang chạy. Customer Service và Review Service tự tạo database riêng theo cấu hình mặc định; có thể đổi URL qua `CUSTOMER_DATABASE_URL` và `REVIEW_DATABASE_URL`.

## 6. Cơ sở dữ liệu
- Tour Service sử dụng MySQL.
- Tour Service sử dụng database `traveltour_tour_db`, gồm các bảng `categories`, `destinations`, `tours` và `tour_images`.
- Booking Service sử dụng Microsoft SQL Server.
- Booking Service sử dụng database `traveltour_booking_db`, gồm các bảng `bookings`, `booking_details` và `payments`.
- Customer Service sử dụng database riêng `traveltour_customer_db`, gồm các bảng `customers` và `customer_addresses`.
- Review Service sử dụng database riêng `traveltour_review_db`, gồm các bảng `reviews` và `review_images`.
- Booking Service dùng Windows Authentication; tài khoản Windows đang chạy ứng dụng phải được cấp quyền trên database `traveltour_booking_db` (bao gồm quyền tạo/cập nhật bảng).
- Lệnh Maven tự tải SQL Server authentication DLL x64 cần thiết. Khi chạy bằng cách khác từ thư mục gốc, JVM cần `-Djava.library.path=backend\booking-service\target\native`.
- File `.env` không được đưa lên Git. Tạo database `traveltour_booking_db` trong SQL Server trước khi chạy service.

## 7. REST API (Lab 02 & 03)

Mỗi service cung cấp CRUD JSON độc lập:

| Service | Base URL | Endpoints |
|---|---|---|
| Tour Service | `http://localhost:8081` | `/api/tours`, `/api/categories`, `/api/destinations` |
| Booking Service | `http://localhost:8082` | `/api/bookings`, `/api/bookings/{bookingId}/details`, `/api/bookings/{bookingId}/payments` |
| Customer Service | `http://localhost:8083` | `/api/customers`, `/api/customers/{id}`, `/api/customers?email=...`, `/api/customers/{id}/addresses` |
| Review Service | `http://localhost:8084` | `/api/reviews`, `/api/reviews/{id}/images` |

Các nhóm endpoint trên hỗ trợ thao tác CRUD. Review có thể lọc bằng `GET /api/reviews?tourId=...` hoặc `customerId=...`.

- `POST` trả về `201 Created`.
- `GET` và `PUT` trả về `200 OK`.
- `DELETE` trả về `204 No Content`.
- ID không tồn tại trả về `404 Not Found`; dữ liệu không hợp lệ trả về `400 Bad Request`.
- Booking Service xác thực Tour qua RestClient. Khi tạo booking, service kiểm tra ngày đi, giữ chỗ và tính tổng tiền từ giá Tour; nếu lưu booking thất bại, service hoàn lại số ghế đã giữ.
- Booking Service tra cứu Customer theo email qua Customer Service trước khi giữ chỗ, lưu `customerId` như tham chiếu logic (không tạo khóa ngoại) và tạo Booking Detail cho khách đặt chính. Email phải tồn tại trong Customer Service.
- Tour Service chỉ giữ chỗ cho tour đang `ACTIVE`; Booking Service lấy giá và trạng thái từ response tour. Có thể cấu hình địa chỉ Tour Service bằng `TOUR_SERVICE_URL` (mặc định `http://localhost:8081`).
- Khi xóa booking, số ghế được trả lại cho Tour Service. API cập nhật booking chỉ nhận thông tin khách và ngày đi; mã tour, số người, trạng thái và tổng tiền do hệ thống quản lý để bảo toàn số ghế.
- Client tra cứu booking bằng `GET /api/bookings?email=...`; Admin dùng `GET /api/bookings` để quản lý danh sách.
- `Booking.tourId` là mã tham chiếu tới Tour Service, không phải khóa ngoại giữa hai cơ sở dữ liệu.
- `Review.tourId` và `Review.customerId` là mã tham chiếu tới các service tương ứng, không phải khóa ngoại giữa các database.

### Postman Collection (Lab 02 & 03)

Import `postman/TravelTour-Lab-02.postman_collection.json` vào Postman. Collection giữ các request CRUD Lab 02 và bổ sung kiểm thử Lab 03. Chạy folder theo thứ tự hiển thị: Tour, Customer, Booking, Lab 03, Review, Cleanup Tour, Cleanup Customer. Các request POST lưu ID vào collection variables; cleanup chỉ xóa dữ liệu test được tạo trong lượt chạy.

Lab 03 kiểm tra tra cứu Customer theo email, DTO phản hồi, validation `400`, Customer/Tour không tồn tại `404`, tour không hoạt động `409`, tính tổng tiền từ giá Tour, tham chiếu `customerId`, Booking Detail của khách chính và cleanup Booking. Folder `Manual only - Tour Service outage (503)` được bỏ qua mặc định; chỉ chạy riêng request đó khi Tour Service đã dừng, các service phụ thuộc khác vẫn hoạt động, và collection variable `runTourOutageCase` được đặt thành `true`. Khởi động lại Tour Service và đặt biến về `false` sau khi kiểm thử.

Booking phát sự kiện `booking.created` qua RabbitMQ sau khi transaction commit. Vì vậy, cần khởi động RabbitMQ trước khi chạy các POST Booking thành công; nếu RabbitMQ chưa sẵn sàng, API có thể báo lỗi sau khi bản ghi đã được commit. Kiểm tra cấu hình database và cổng `8081`–`8084` trước khi chạy Collection Runner.

Lưu ý về số lượng: file Lab 02 có sẵn trong workspace chứa 54 request items, không phải 62. Cả 54 request được giữ lại; collection sau khi thêm 11 request Lab 03 và một request outage thủ công có tổng cộng 66 request items. Nếu cần đủ chính xác 62 request Lab 02, cần bổ sung bản collection nguồn còn thiếu 8 request.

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
- Admin: `/admin` — CRUD tour, danh mục và điểm đến; quản lý booking và cập nhật trạng thái booking.
- Mã frontend được tổ chức trong một ứng dụng Vite; các trang Admin và Client nằm trong `src/pages/admin` và `src/pages/client`.
- Có thể cấu hình URL backend bằng cách sao chép `.env.example` thành `.env` trong thư mục `frontend`.
- Các backend cho phép CORS từ `http://localhost:5173`.

## 9. RabbitMQ và xử lý bất đồng bộ (Lab 04)

Cài Erlang/OTP phiên bản tương thích với RabbitMQ, sau đó cài RabbitMQ Server trên Windows bằng tài khoản quản trị. Nếu RabbitMQ CLI không tìm thấy Erlang, đặt biến môi trường hệ thống `ERLANG_HOME` trỏ tới thư mục cài Erlang (ví dụ `D:\Erlang OTP` trên máy dùng để kiểm thử Lab 04), rồi mở lại terminal. Bật Management Plugin từ RabbitMQ Command Prompt:

```powershell
rabbitmq-plugins.bat enable rabbitmq_management
```

Khởi động RabbitMQ trước Tour Service và Booking Service. Hai service kết nối tới `localhost:5672`; Management UI ở `http://localhost:15672` (tài khoản mặc định `guest`/`guest`, chỉ dùng trên máy cục bộ).

### Các API minh họa

- Booking Service minh họa xử lý đồng bộ `POST /api/demo/order/synchronous`, xử lý `@Async` tại `POST /api/demo/order/async`, và gửi xác nhận qua RabbitMQ tại `POST /api/demo/order`.
- `POST /api/demo/message` nhận nội dung String dạng `text/plain`.
- `POST /api/demo/email` nhận JSON gồm `recipient`, `subject`, `body`.
- Khi tạo booking, Booking Service giữ chỗ đồng bộ qua RestClient rồi phát event `booking.created` dạng JSON sau khi transaction commit. Tour Service tiêu thụ event, lưu bản ghi idempotent và cung cấp `GET /api/tours/{tourId}/booking-events` để xác minh.
- Các queue `booking.email.queue`, `booking.demo.string.queue` và `tour.booking.created.queue` là durable. Consumer mặc định chạy tuần tự với prefetch 1.
- Có thể cấu hình RabbitMQ bằng `RABBITMQ_HOST`, `RABBITMQ_PORT`, `RABBITMQ_USERNAME`, `RABBITMQ_PASSWORD`.

### Kiểm thử bằng PowerShell

Đảm bảo Booking Service đang chạy ở cổng `8082`. Gọi API bằng `Invoke-RestMethod`; không nhập URL trực tiếp như một lệnh PowerShell.

So sánh synchronous với `@Async`:

```powershell
Measure-Command {
  Invoke-RestMethod -Uri 'http://localhost:8082/api/demo/order/synchronous' -Method Post
}

Measure-Command {
  Invoke-RestMethod -Uri 'http://localhost:8082/api/demo/order/async' -Method Post
}
```

Synchronous mô phỏng khoảng 6 giây xử lý; async thường trả response sau khoảng 1 giây trong khi gửi email tiếp tục ở nền. Đối chiếu log để thấy thread gửi email của synchronous cùng thread request, còn async khác thread.

Gửi String:

```powershell
Invoke-RestMethod -Uri 'http://localhost:8082/api/demo/message' `
  -Method Post -ContentType 'text/plain' -Body 'Lab04 String test'
```

Gửi JSON:

```json
{
  "recipient": "customer@example.com",
  "subject": "Lab04 JSON test",
  "body": "RabbitMQ JSON payload"
}
```

Gửi payload JSON bằng PowerShell:

```powershell
$body = @{
  recipient = 'customer@example.com'
  subject = 'Lab04 JSON test'
  body = 'RabbitMQ JSON payload'
} | ConvertTo-Json

Invoke-RestMethod -Uri 'http://localhost:8082/api/demo/email' `
  -Method Post -ContentType 'application/json' -Body $body
```

Đối với cả hai API, response xác nhận message đã được xếp hàng. Trong Management UI, kiểm tra queue tương ứng, số Consumer và số message; sau khi xử lý thành công, `Ready` và `Unacknowledged` trở về 0.

### Kiểm thử tích hợp RestClient và RabbitMQ

Gửi `POST /api/bookings` với một customer đã tồn tại, tour đang `ACTIVE`, số người còn chỗ và ngày đi nằm trong khoảng ngày của tour. Booking Service gọi Tour Service để giữ chỗ qua RestClient; sau khi booking commit, event được publish qua RabbitMQ. Xác minh booking trong response, event tại `GET /api/tours/{tourId}/booking-events`, log của hai service và queue `tour.booking.created.queue`.

Để kiểm tra queue durable khi Tour Consumer tạm dừng, chạy Tour Service với listener tắt:

```powershell
cd backend\tour-service
$env:RABBITMQ_LISTENER_AUTO_STARTUP = 'false'
.\mvnw.cmd spring-boot:run
```

Tour Service vẫn phục vụ API giữ chỗ. Tạo một booking khi Consumer đang tắt: queue `tour.booking.created.queue` phải có message chờ. Dừng Tour Service rồi khởi động lại trong terminal mới, không đặt biến trên (mặc định là `true`); Consumer sẽ nhận message và event sẽ xuất hiện trong API tra cứu. Việc tạo booking làm giảm số chỗ của tour.

Payload email thiếu trường bắt buộc phải bị API từ chối với HTTP `400` và không được publish. Kiểm thử tại API boundary:

```powershell
Invoke-RestMethod -Uri 'http://localhost:8082/api/demo/email' `
  -Method Post -ContentType 'application/json' `
  -Body '{"recipient":"","subject":"Invalid test","body":"Must be rejected"}'
```

### Trạng thái kiểm thử hiện tại

- Đã xác minh RabbitMQ Management UI, gửi/nhận String và JSON, quy trình booking qua RestClient + RabbitMQ, và message được giữ trong queue rồi xử lý sau khi Tour Consumer khởi động lại.
- Payload JSON không hợp lệ đã được kiểm tra tại API boundary: HTTP `400`, số message publish không tăng. Chưa thử gửi trực tiếp payload hỏng vào RabbitMQ Consumer.
- Bộ test tự động Booking Service trước đó đạt 27/27. Phép đo thủ công synchronous/async và ảnh minh chứng/báo cáo Lab 04 vẫn cần hoàn tất.

### Kết quả runtime Lab 04 đã xác minh

- Cả 4 backend chạy bằng JDK 21: Tour `8081`, Booking `8082`, Customer `8083`, Review `8084`.
- Synchronous demo: khoảng `6080 ms`.
- Asynchronous demo: khoảng `1069 ms`.
- String message đã được gửi và Consumer tiếp nhận thành công.
- JSON email đã được gửi và Consumer tiếp nhận thành công.
- Payload JSON thiếu `recipient` trả HTTP `400`.
- Đã gửi 20 String message đồng thời; toàn bộ request hoàn thành.
- Dừng Tour Service: queue `tour.booking.created.queue` có `messages=1`, `ready=1`, `consumers=0`.
- Khởi động lại Tour Service: queue cuối cùng có `consumers=1`, `messages=0`, `ready=0`, `unacked=0`.
- Booking `28` đã được tạo và event xuất hiện tại `GET /api/tours/2/booking-events`.

### Bộ kiểm thử Lab 04 có sẵn

- Postman nên chạy các request trong folder `9. Lab 04 - RabbitMQ Demo`.
- Chạy đồng thời 20 request bằng script Postman có trong request `20 requests simultaneously`.
- Kiểm tra Queue trên RabbitMQ Management trước và sau khi Consumer tạm dừng.
- Kết quả runtime cần được ghi bằng terminal/ảnh Postman/ảnh RabbitMQ; source code không thay thế bằng chứng runtime.

## 10. Hoàn thiện Lab 05

### Mock Authentication

Frontend cung cấp tài khoản giả lập tập trung tại `frontend/src/services/authService.js`:

- `admin / 123456`: quyền `Admin`, truy cập `/admin`.
- `client / 123456`: quyền `Client`, truy cập trang khách.
- Trang đăng nhập: `http://localhost:5173/login`.

Mock Authentication chỉ phục vụ phát triển, kiểm thử và demo. Không thay thế cơ chế xác thực thực tế ở Lab tiếp theo.

### Quy trình nghiệp vụ thứ hai

Hủy hoặc cập nhật booking sang trạng thái `CANCELLED` phối hợp hai cơ chế:

1. Booking Service gọi Tour Service qua RestClient để hoàn lại số chỗ.
2. Sau khi transaction booking commit, Booking Service publish event `booking.cancelled` tới exchange `booking.events`.
3. Tour Service nhận event qua queue `tour.booking.cancelled.queue`, ghi lại event và dùng event ID/booking ID để tránh xử lý trùng.

Các quy trình đã hoàn thiện kết hợp RestClient và RabbitMQ gồm tạo booking và hủy booking.

### Kiểm tra tự động hiện tại

- Frontend: 29 test pass, production build pass.
- Booking Service: 27 test pass bằng JDK 21.
- Customer Service: 5 test pass.
- Review Service: 3 test pass.
- Tour Service: 16 test pass, bao gồm consumer tạo/hủy booking và idempotency.

Queue settings, host/port và listener startup có thể cấu hình bằng các thuộc tính trong `application.properties` và những biến môi trường nêu trên.

Kiểm tra frontend và backend:

```powershell
cd frontend
npm.cmd test
npm.cmd run build

cd ..\backend\tour-service
.\mvnw.cmd test

cd ..\booking-service
.\mvnw.cmd test

cd ..\customer-service
.\mvnw.cmd test

cd ..\review-service
.\mvnw.cmd test
```

Việc khởi động ứng dụng cần database tương ứng đang hoạt động và được cấu hình trong `application.properties`.

## 10. Chuẩn bị Lab 05

Rà soát mã nguồn ngày 2026-12-12:

- Hệ thống có 4 Business Microservices, nằm trong phạm vi Lab 05 (4–6 services): Tour Service `8081`/MySQL `traveltour_tour_db`; Booking Service `8082`/SQL Server `traveltour_booking_db`; Customer Service `8083`/MySQL `traveltour_customer_db`; Review Service `8084`/MySQL `traveltour_review_db`.
- Backend dùng Java 21, Spring Boot 4.2.0, Maven và Spring Data JPA. Frontend dùng React 19, React Router 7 và Vite 7.
- Booking Service gọi Customer và Tour qua RestClient. Luồng tạo booking giữ chỗ đồng bộ với Tour Service, sau khi commit phát JSON qua RabbitMQ direct exchange `booking.events`, routing key `booking.created`; Tour Service nhận tại queue durable `tour.booking.created.queue`.
- Đã kiểm chứng runtime trong Lab 04: trao đổi String và JSON; tạo booking và nhận event tại Tour Service; message được giữ trong queue khi Consumer dừng và xử lý sau khi Consumer chạy lại; payload email thiếu trường bị từ chối HTTP 400.
- Hiện mới có một quy trình kết hợp RestClient và RabbitMQ được kiểm chứng end-to-end. Lab 05 yêu cầu tối thiểu hai quy trình; cần thiết kế và kiểm thử thêm quy trình thứ hai trước khi đánh dấu hoàn tất.
- `.env` được ignore và file `.env` của Booking Service không được Git track. Không đưa mật khẩu hoặc giá trị bí mật vào README, tài liệu hay Postman collection.
- Tài liệu kiến trúc và workbook tự kiểm thử Lab 05 được tạo riêng theo thông tin sinh viên; các ô kiểm thử được để trạng thái chưa kiểm tra cho tới khi có bằng chứng thực tế.

Các hạng mục cần tiếp tục trong Lab 05:

1. Hoàn thiện và đối chiếu sơ đồ kiến trúc cùng dữ liệu trong báo cáo MS_V2.
2. Tự kiểm thử CRUD, Technical và Business; ghi bằng chứng/kết quả trong workbook.
3. Xây dựng hoặc hoàn thiện quy trình nghiệp vụ kết hợp thứ hai, sau khi chốt yêu cầu và phạm vi.
4. Kiểm tra chéo, bổ sung báo cáo/Postman và cập nhật tài liệu đề tài.

Chưa xác nhận đầy đủ ở lần rà soát này: mock authentication, responsive trên nhiều kích thước màn hình, database/schema/seed từng service, tất cả test tự động và kết quả kiểm thử CRUD tổng thể. Không xem các mục này là đạt nếu chưa có kết quả kiểm chứng.

## 11. Lab 06 — Service Discovery, Load Balancing, API Gateway và Config Server

### Giai đoạn 1 — Eureka

- `backend/discovery-server` chạy tại `http://localhost:8761`.
- Eureka server không đăng ký hoặc fetch registry cho chính nó.
- Tour, Booking, Customer và Review đăng ký với Eureka qua `EUREKA_SERVER_URL`.
- Spring Cloud version: `2026.0.0`, Java: `21`.

### Giai đoạn 2 — Load Balancing

- Booking Service có Spring Cloud LoadBalancer.
- RestClient dùng tên service thay cho IP/port cố định:
  - `http://tour-service`
  - `http://customer-service`
- Tour có endpoint `GET /api/tours/instance`.
- Customer có endpoint `GET /api/customers/instance`.
- Booking có endpoint demo `GET /api/test/tour` và `GET /api/test/customer`.

### Giai đoạn 3 — API Gateway

- `backend/api-gateway` chạy tại `http://localhost:8080`.
- Gateway route `/api/tours/**`, `/api/categories/**`, `/api/destinations/**` tới Tour Service.
- Gateway route `/api/bookings/**`, `/api/demo/**`, `/api/test/**` tới Booking Service.
- Gateway route `/api/customers/**` tới Customer Service.
- Gateway route `/api/reviews/**` tới Review Service.
- Frontend mặc định gọi API qua `http://localhost:8080/api/...`.
- CORS được cấu hình tập trung tại Gateway.

### Giai đoạn 4 — Config Server

- `backend/config-server` chạy tại `http://localhost:8888`.
- Config repository: `config-repo/` trong thư mục gốc.
- Config Server dùng native profile.
- Config Client được thêm vào Tour, Booking, Customer, Review và API Gateway.
- Kiểm tra cấu hình bằng:
  - `http://localhost:8888/tour-service/default`
  - `http://localhost:8888/booking-service/default`
  - `http://localhost:8888/customer-service/default`
  - `http://localhost:8888/review-service/default`
  - `http://localhost:8888/api-gateway/default`
- Tour cung cấp `GET /api/tours/message` để xác minh `app.message` từ Config Server.

### Thứ tự khởi động Lab 06

```powershell
# 1. Database và RabbitMQ
# 2. Discovery Server: 8761
cd backend/discovery-server
mvn.cmd spring-boot:run

# 3. Config Server: 8888
cd ../config-server
mvn.cmd spring-boot:run

# 4. Microservices: 8081, 8082, 8083, 8084
cd ../tour-service
.\mvnw.cmd spring-boot:run

# 5. API Gateway: 8080
cd ../api-gateway
mvn.cmd spring-boot:run
```
