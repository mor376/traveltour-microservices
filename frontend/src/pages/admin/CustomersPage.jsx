import { useEffect, useState } from "react";
import { customerService } from "../../services/customerService.js";

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    customerService.getAll()
      .then(setCustomers)
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Không thể tải danh sách khách hàng."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="admin-content">
      <div className="admin-page-heading">
        <div>
          <div className="admin-eyebrow">CUSTOMER SERVICE</div>
          <h1>Khách hàng</h1>
          <p>Danh sách khách hàng được tải trực tiếp từ Customer Service.</p>
        </div>
      </div>

      {error && <div className="admin-toast is-error" role="alert">{error}</div>}

      <section className="admin-table-card">
        <div className="admin-card-heading">
          <div><h2>Danh sách khách hàng</h2><p>{customers.length} hồ sơ</p></div>
        </div>
        <div className="admin-table-scroll">
          <table className="admin-data-table">
            <thead>
              <tr><th>MÃ KHÁCH</th><th>HỌ VÀ TÊN</th><th>EMAIL</th><th>ĐIỆN THOẠI</th><th>ĐỊA CHỈ</th></tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td className="admin-id">#{customer.id}</td>
                  <td><strong className="admin-primary-cell">{customer.fullName}</strong></td>
                  <td>{customer.email}</td>
                  <td>{customer.phone}</td>
                  <td>{customer.addresses?.length ?? 0}</td>
                </tr>
              ))}
              {loading && <tr><td className="admin-empty-row" colSpan={5}>Đang tải dữ liệu khách hàng...</td></tr>}
              {!loading && !error && customers.length === 0 && (
                <tr><td className="admin-empty-row" colSpan={5}>Chưa có khách hàng trong hệ thống.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
