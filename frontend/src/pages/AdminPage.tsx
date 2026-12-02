import { useEffect, useState, type FormEvent } from "react";
import { api } from "../api";
import type { Booking, Tour, TourRequest } from "../types";

const money = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 });

type TourForm = {
  name: string;
  destination: string;
  description: string;
  durationDays: string;
  price: string;
  availableSeats: string;
  startDate: string;
  endDate: string;
};

const emptyTourForm: TourForm = {
  name: "", destination: "", description: "", durationDays: "1", price: "0", availableSeats: "1", startDate: "", endDate: "",
};

export default function AdminPage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tourForm, setTourForm] = useState<TourForm>(emptyTourForm);
  const [editingTourId, setEditingTourId] = useState<number | null>(null);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  async function reloadData() {
    const [tourData, bookingData] = await Promise.all([api.getTours(), api.getBookings()]);
    setTours(tourData);
    setBookings(bookingData);
  }

  useEffect(() => {
    reloadData()
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load admin data."))
      .finally(() => setLoading(false));
  }, []);

  async function saveTour(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (tourForm.endDate < tourForm.startDate) {
      setError("The end date must be on or after the start date.");
      return;
    }
    const payload: TourRequest = {
      name: tourForm.name,
      destination: tourForm.destination,
      description: tourForm.description,
      durationDays: Number(tourForm.durationDays),
      price: Number(tourForm.price),
      availableSeats: Number(tourForm.availableSeats),
      startDate: tourForm.startDate,
      endDate: tourForm.endDate,
    };
    try {
      if (editingTourId === null) {
        await api.createTour(payload);
        setNotice("Tour created.");
      } else {
        await api.updateTour(editingTourId, payload);
        setNotice("Tour updated.");
      }
      setTourForm(emptyTourForm);
      setEditingTourId(null);
      await reloadData();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Tour could not be saved.");
    }
  }

  function editTour(tour: Tour) {
    setEditingTourId(tour.id);
    setTourForm({
      name: tour.name,
      destination: tour.destination,
      description: tour.description ?? "",
      durationDays: String(tour.durationDays),
      price: String(tour.price),
      availableSeats: String(tour.availableSeats),
      startDate: tour.startDate,
      endDate: tour.endDate,
    });
    document.getElementById("tour-form")?.scrollIntoView({ behavior: "smooth" });
  }

  async function deleteTour(tour: Tour) {
    if (!window.confirm(`Delete "${tour.name}"?`)) return;
    setError("");
    setNotice("");
    try {
      await api.deleteTour(tour.id);
      setNotice("Tour deleted.");
      await reloadData();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Tour could not be deleted.");
    }
  }

  async function saveBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingBooking) return;
    setError("");
    setNotice("");
    try {
      const updated = await api.updateBooking(editingBooking.id, {
        customerName: editingBooking.customerName,
        customerEmail: editingBooking.customerEmail,
        customerPhone: editingBooking.customerPhone,
        travelDate: editingBooking.travelDate,
      });
      setBookings((current) => current.map((booking) => booking.id === updated.id ? updated : booking));
      setEditingBooking(null);
      setNotice(`Booking #${updated.id} updated.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Booking could not be updated.");
    }
  }

  async function deleteBooking(booking: Booking) {
    if (!window.confirm(`Delete booking #${booking.id} and release its seats?`)) return;
    setError("");
    setNotice("");
    try {
      await api.deleteBooking(booking.id);
      setBookings((current) => current.filter((item) => item.id !== booking.id));
      setNotice(`Booking #${booking.id} deleted and seats released.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Booking could not be deleted.");
    }
  }

  const tourName = (id: number) => tours.find((tour) => tour.id === id)?.name ?? `Tour #${id}`;

  return (
    <div className="page-wrap admin-page">
      <section className="admin-hero">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> THE CONTROL ROOM</div>
          <h1>Good trips start<br />with <em>good details.</em></h1>
          <p>Keep the tours fresh and the bookings in good hands.</p>
        </div>
        <div className="admin-stats">
          <div><strong>{tours.length.toString().padStart(2, "0")}</strong><span>ACTIVE TOURS</span></div>
          <div><strong>{bookings.length.toString().padStart(2, "0")}</strong><span>BOOKINGS</span></div>
        </div>
      </section>

      {(error || notice) && <div className={`admin-alert ${error ? "error" : "success"}`} role={error ? "alert" : "status"}>{error || notice}</div>}

      <section className="admin-section" id="tour-form">
        <div className="section-heading admin-heading">
          <div><div className="eyebrow">INVENTORY</div><h2>Tour collection</h2></div>
          <span className="count-label">{tours.length} listed</span>
        </div>
        <div className="admin-grid">
          <form className="panel admin-form" onSubmit={saveTour}>
            <div className="form-topline"><span>{editingTourId === null ? "ADD A TOUR" : `EDIT TOUR #${editingTourId}`}</span><span>TOUR DETAILS</span></div>
            <label>Tour name<input value={tourForm.name} maxLength={150} onChange={(event) => setTourForm({ ...tourForm, name: event.target.value })} required /></label>
            <label>Destination<input value={tourForm.destination} maxLength={100} onChange={(event) => setTourForm({ ...tourForm, destination: event.target.value })} required /></label>
            <label>Description<textarea value={tourForm.description} maxLength={2000} rows={3} onChange={(event) => setTourForm({ ...tourForm, description: event.target.value })} /></label>
            <div className="form-row">
              <label>Days<input type="number" min="1" value={tourForm.durationDays} onChange={(event) => setTourForm({ ...tourForm, durationDays: event.target.value })} required /></label>
              <label>Price (VND)<input type="number" min="0" step="1000" value={tourForm.price} onChange={(event) => setTourForm({ ...tourForm, price: event.target.value })} required /></label>
            </div>
            <label>Available seats<input type="number" min="0" value={tourForm.availableSeats} onChange={(event) => setTourForm({ ...tourForm, availableSeats: event.target.value })} required /></label>
            <div className="form-row">
              <label>Start date<input type="date" value={tourForm.startDate} onChange={(event) => setTourForm({ ...tourForm, startDate: event.target.value })} required /></label>
              <label>End date<input type="date" min={tourForm.startDate} value={tourForm.endDate} onChange={(event) => setTourForm({ ...tourForm, endDate: event.target.value })} required /></label>
            </div>
            <button className="button button-dark button-full">{editingTourId === null ? "Add tour" : "Save changes"} <span aria-hidden="true">↗</span></button>
            {editingTourId !== null && <button className="button button-quiet button-full" type="button" onClick={() => { setEditingTourId(null); setTourForm(emptyTourForm); }}>Cancel editing</button>}
          </form>
          <div className="tour-admin-list">
            {loading ? <div className="empty-state">Loading tours...</div> : tours.length === 0 ? <div className="empty-state">Your tour collection is empty.</div> : tours.map((tour, index) => (
              <article className="admin-tour-row" key={tour.id}>
                <div className={`admin-tour-badge badge-${index % 3}`}>{String(tour.id).padStart(2, "0")}</div>
                <div className="admin-tour-main">
                  <strong>{tour.name}</strong><span>{tour.destination} · {tour.durationDays} days</span>
                  <small>{tour.availableSeats} seats · {money.format(tour.price)}</small>
                </div>
                <div className="row-actions">
                  <button className="mini-button" type="button" onClick={() => editTour(tour)}>Edit</button>
                  <button className="mini-button danger-text" type="button" onClick={() => deleteTour(tour)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="admin-section">
        <div className="section-heading admin-heading">
          <div><div className="eyebrow">GUEST LIST</div><h2>Bookings</h2></div>
          <span className="count-label">{bookings.length} total</span>
        </div>
        <div className="panel table-panel">
          <div className="table-scroll">
            <table>
              <thead><tr><th>GUEST</th><th>TRIP</th><th>TRAVEL DATE</th><th>PEOPLE</th><th>TOTAL</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
              <tbody>
                {bookings.map((booking) => <tr key={booking.id}>
                  <td><strong>{booking.customerName}</strong><span>{booking.customerEmail}</span></td>
                  <td>{tourName(booking.tourId)}</td>
                  <td>{booking.travelDate}</td>
                  <td>{booking.participantCount}</td>
                  <td>{money.format(booking.totalPrice)}</td>
                  <td><span className={`status-pill status-${booking.status.toLowerCase()}`}>{booking.status}</span></td>
                  <td><div className="row-actions">
                    <button className="mini-button" type="button" onClick={() => setEditingBooking(booking)}>Edit</button>
                    <button className="mini-button danger-text" type="button" onClick={() => deleteBooking(booking)}>Delete</button>
                  </div></td>
                </tr>)}
                {!loading && bookings.length === 0 && <tr><td className="table-empty" colSpan={7}>No bookings yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {editingBooking && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
        if (event.target === event.currentTarget) setEditingBooking(null);
      }}>
        <form className="panel edit-booking-modal" onSubmit={saveBooking}>
          <div className="form-topline"><span>EDIT BOOKING</span><button className="modal-close" type="button" onClick={() => setEditingBooking(null)} aria-label="Close">×</button></div>
          <p className="modal-subtitle">{tourName(editingBooking.tourId)} · {editingBooking.participantCount} travelers</p>
          <label>Customer name<input value={editingBooking.customerName} onChange={(event) => setEditingBooking({ ...editingBooking, customerName: event.target.value })} required /></label>
          <label>Email<input type="email" value={editingBooking.customerEmail} onChange={(event) => setEditingBooking({ ...editingBooking, customerEmail: event.target.value })} required /></label>
          <label>Phone<input value={editingBooking.customerPhone} onChange={(event) => setEditingBooking({ ...editingBooking, customerPhone: event.target.value })} required /></label>
          <label>Travel date<input type="date" value={editingBooking.travelDate} onChange={(event) => setEditingBooking({ ...editingBooking, travelDate: event.target.value })} required /></label>
          <p className="form-footnote">Tour, traveler count and calculated total are locked to preserve seat reservations.</p>
          <button className="button button-dark button-full">Save booking changes</button>
        </form>
      </div>}
    </div>
  );
}
