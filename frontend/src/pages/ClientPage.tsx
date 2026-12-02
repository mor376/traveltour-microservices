import { useEffect, useState, type FormEvent } from "react";
import { api } from "../api";
import { isDateWithinTour } from "../date";
import type { Booking, Tour } from "../types";

const money = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 });
const displayDate = (date: string) =>
  new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${date}T00:00:00`));

export default function ClientPage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tourId, setTourId] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [participantCount, setParticipantCount] = useState(1);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.getTours()
      .then((tourData) => {
        setTours(tourData);
        if (tourData.length > 0) setTourId(String(tourData[0].id));
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load travel data."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const email = customerEmail.trim();
    if (!email) {
      setBookings([]);
      return;
    }

    let active = true;
    const timeout = window.setTimeout(() => {
      api.getBookingsByEmail(email)
        .then((items) => {
          if (active) setBookings(items);
        })
        .catch((cause: unknown) => {
          if (active) setError(cause instanceof Error ? cause.message : "Could not load matching bookings.");
        });
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [customerEmail]);

  const selectedTour = tours.find((tour) => String(tour.id) === tourId);
  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!selectedTour) {
      setError("Choose a tour before continuing.");
      return;
    }
    if (!isDateWithinTour(travelDate, selectedTour.startDate, selectedTour.endDate)) {
      setError("Choose a travel date within the selected tour's schedule.");
      return;
    }

    setSubmitting(true);
    try {
      const booking = await api.createBooking({
        tourId: selectedTour.id,
        customerName,
        customerEmail,
        customerPhone,
        participantCount,
        travelDate,
      });
      setBookings((current) => [booking, ...current]);
      setNotice(`You're booked! Booking #${booking.id} is ${booking.status.toLowerCase()}.`);
      setCustomerName("");
      setCustomerPhone("");
      setParticipantCount(1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Booking could not be completed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-wrap">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> SMALL GROUPS. BIG MEMORIES.</div>
          <h1>Find your next<br /><em>great escape.</em></h1>
          <p>Thoughtful trips, local stories, and the kind of moments you’ll talk about long after you’re home.</p>
          <a className="button button-dark" href="#tours">Explore the trips <span aria-hidden="true">↘</span></a>
        </div>
        <div className="hero-art" aria-label="Illustration of a sunny mountain landscape" role="img">
          <span className="sun" />
          <span className="mountain mountain-back" />
          <span className="mountain mountain-front" />
          <span className="hero-label">GO A LITTLE<br />FURTHER</span>
        </div>
        <div className="hero-index">01 <span /> 03</div>
      </section>

      <section className="section-block" id="tours">
        <div className="section-heading">
          <div><div className="eyebrow">THE GOOD STUFF</div><h2>Trips worth taking</h2></div>
          <p>Pick a place. We’ll take care of the details.</p>
        </div>
        {loading ? <div className="empty-state">Finding the best trips...</div> : tours.length === 0 ? (
          <div className="empty-state">No tours are available right now. Please check back soon.</div>
        ) : (
          <div className="tour-grid">
            {tours.map((tour, index) => (
              <article className={`tour-card tour-card-${index % 3}`} key={tour.id}>
                <div className="tour-visual">
                  <span className="tour-number">0{index + 1}</span>
                  <span className="tour-visual-word">{tour.destination.split(/[ ,]/)[0]}</span>
                  <span className="tour-duration">{tour.durationDays} DAYS</span>
                </div>
                <div className="tour-content">
                  <div className="tour-location">{tour.destination} <span>·</span> {displayDate(tour.startDate)}</div>
                  <h3>{tour.name}</h3>
                  <p>{tour.description || "A little time away, thoughtfully planned."}</p>
                  <div className="tour-card-bottom">
                    <strong>{money.format(tour.price)} <small>/ person</small></strong>
                    <button className="text-button" type="button" onClick={() => {
                      setTourId(String(tour.id));
                      setTravelDate(tour.startDate);
                      document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
                    }}>Book this trip <span aria-hidden="true">→</span></button>
                  </div>
                  <div className="seats-note">{tour.availableSeats} seats left · Ends {displayDate(tour.endDate)}</div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="booking-section" id="booking">
        <div className="booking-intro">
          <div className="eyebrow">MAKE IT YOURS</div>
          <h2>One little form.<br /><em>One big trip.</em></h2>
          <p>Tell us who’s coming and when you’d like to go. Your seats are reserved as soon as your booking is confirmed.</p>
          <div className="booking-aside"><span>✳</span> Questions? Your trip starts with a hello.</div>
        </div>
        <form className="booking-form panel" onSubmit={submitBooking}>
          <div className="form-topline"><span>YOUR BOOKING</span><span>01 — 04</span></div>
          <label>Choose a trip
            <select value={tourId} onChange={(event) => {
              const nextTour = tours.find((tour) => String(tour.id) === event.target.value);
              setTourId(event.target.value);
              if (nextTour) setTravelDate(nextTour.startDate);
            }} required>
              {tours.map((tour) => <option value={tour.id} key={tour.id}>{tour.name} — {tour.destination}</option>)}
            </select>
          </label>
          <div className="form-row">
            <label>Travel date
              <input type="date" value={travelDate} min={selectedTour?.startDate} max={selectedTour?.endDate}
                onChange={(event) => setTravelDate(event.target.value)} required />
            </label>
            <label>Travelers
              <input type="number" min="1" max={selectedTour?.availableSeats ?? 1} value={participantCount}
                onChange={(event) => setParticipantCount(Number(event.target.value))} required />
            </label>
          </div>
          <div className="form-row">
            <label>Your name
              <input type="text" autoComplete="name" maxLength={150} value={customerName}
                onChange={(event) => setCustomerName(event.target.value)} placeholder="e.g. Alex Nguyen" required />
            </label>
            <label>Phone number
              <input type="tel" autoComplete="tel" maxLength={30} value={customerPhone}
                onChange={(event) => setCustomerPhone(event.target.value)} placeholder="+84 ..." required />
            </label>
          </div>
          <label>Email address
            <input type="email" autoComplete="email" maxLength={254} value={customerEmail}
              onChange={(event) => setCustomerEmail(event.target.value)} placeholder="you@example.com" required />
          </label>
          {selectedTour && <div className="price-summary"><span>Estimated total</span><strong>{money.format(selectedTour.price * participantCount)}</strong></div>}
          {error && <p className="form-message error" role="alert">{error}</p>}
          {notice && <p className="form-message success" role="status">{notice}</p>}
          <button className="button button-coral button-full" disabled={submitting || tours.length === 0}>
            {submitting ? "Reserving your seats..." : "Reserve my seats"} <span aria-hidden="true">↗</span>
          </button>
          <p className="form-footnote">No payment collected here. The team will follow up to confirm your trip.</p>
        </form>
      </section>

      <section className="section-block my-bookings">
        <div className="section-heading">
          <div><div className="eyebrow">YOUR NEXT CHAPTER</div><h2>Your bookings</h2></div>
          <p>Enter the email used at checkout to find your trips.</p>
        </div>
        {customerEmail.trim() && bookings.length > 0 ? (
          <div className="booking-list">
            {bookings.map((booking) => {
              const tour = tours.find((item) => item.id === booking.tourId);
              return <article className="booking-row" key={booking.id}>
                <div className="booking-row-icon">↗</div>
                <div><strong>{tour?.name ?? `Tour #${booking.tourId}`}</strong><span>{displayDate(booking.travelDate)} · {booking.participantCount} traveler{booking.participantCount === 1 ? "" : "s"}</span></div>
                <span className={`status-pill status-${booking.status.toLowerCase()}`}>{booking.status}</span>
                <strong className="booking-price">{money.format(booking.totalPrice)}</strong>
              </article>;
            })}
          </div>
        ) : <div className="empty-state slim">Your matching bookings will appear here after you book.</div>}
      </section>
    </div>
  );
}
