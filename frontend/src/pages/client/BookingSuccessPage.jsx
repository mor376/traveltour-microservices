import { Fragment as _Fragment } from "react/jsx-runtime";
import { Link, useLocation } from "react-router-dom";
function isBooking(value) {
  return typeof value === "object" && value !== null && "id" in value && typeof value.id === "number" && "status" in value && typeof value.status === "string" && "travelDate" in value && typeof value.travelDate === "string" && "participantCount" in value && typeof value.participantCount === "number";
}
export default function BookingSuccessPage() {
  const location = useLocation();
  const state = location.state;
  const bookingValue = typeof state === "object" && state !== null && "booking" in state ? state.booking : null;
  const booking = isBooking(bookingValue) ? bookingValue : null;
  return <div className="page-wrap"><section className="booking-section"><div className="booking-intro"><div className="eyebrow">ĐẶT TOUR THÀNH CÔNG</div><h2>Hành trình của bạn<br /><em>đã được xác nhận.</em></h2></div><div className="panel booking-form">{booking ? <_Fragment><p><strong>Đặt tour #{booking.id}</strong></p><p>Trạng thái: {booking.status}</p><p>Ngày khởi hành: {booking.travelDate}</p><p>Số khách: {booking.participantCount}</p></_Fragment> : <p>Không tìm thấy thông tin đặt tour gần đây.</p>}<Link className="button button-dark button-full" to="/tours">Xem thêm tour</Link></div></section></div>;
}
