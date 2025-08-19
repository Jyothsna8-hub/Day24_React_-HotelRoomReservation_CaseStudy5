import React, { useState } from "react";
import "./HotelBookingApp.css";

// Child: RoomCard
const RoomCard = ({ room, reservation, toggleRoom, updateDates, isSelected }) => {
  const { checkIn, checkOut } = reservation || { checkIn: "", checkOut: "" };

  return (
    <div className={`card ${isSelected ? "selected" : ""}`}>
      <h4>{room.type}</h4>
      <p>Price: ₹{room.price} / night</p>
      <p>Available: {room.available ? "Yes ✅" : "No ❌"}</p>

      {/* Select/Deselect Button */}
      {room.available && (
        <button
          className="select-btn"
          onClick={() => toggleRoom(room)}
        >
          {isSelected ? "Remove Room" : "Select Room"}
        </button>
      )}

      {/* Date pickers only if selected */}
      {isSelected && (
        <div className="date-picker">
          <label>Check-in: </label>
          <input
            type="date"
            value={checkIn}
            onChange={(e) => updateDates(room.id, "checkIn", e.target.value)}
          />
          <br />
          <label>Check-out: </label>
          <input
            type="date"
            value={checkOut}
            onChange={(e) => updateDates(room.id, "checkOut", e.target.value)}
          />
        </div>
      )}
    </div>
  );
};

// Child: Summary
const Summary = ({ reservations, total, confirmBooking }) => {
  if (reservations.length === 0) return <p className="warning">⚠ Please select a room</p>;

  return (
    <div className="summary">
      <h3>Booking Summary</h3>
      {reservations.map((r) => (
        <div key={r.id} className="summary-item">
          <p><b>Room:</b> {r.type}</p>
          <p><b>Check-in:</b> {r.checkIn || "-"}</p>
          <p><b>Check-out:</b> {r.checkOut || "-"}</p>
          <p><b>Nights:</b> {r.nights}</p>
          <p><b>Subtotal:</b> ₹{r.subtotal}</p>
          <hr />
        </div>
      ))}
      <h3>Total: ₹{total}</h3>
      <button className="confirm-btn" onClick={confirmBooking}>
        Confirm Booking
      </button>
    </div>
  );
};

// Child: Success Page
const SuccessPage = ({ reservations, total, resetBooking }) => (
  <div className="success">
    <h2>🎉 Booking Confirmed!</h2>
    {reservations.map((r) => (
      <div key={r.id} className="summary-item">
        <p><b>Room:</b> {r.type}</p>
        <p><b>Check-in:</b> {r.checkIn}</p>
        <p><b>Check-out:</b> {r.checkOut}</p>
        <p><b>Nights:</b> {r.nights}</p>
        <p><b>Subtotal:</b> ₹{r.subtotal}</p>
        <hr />
      </div>
    ))}
    <h3>Total Paid: ₹{total}</h3>
    <button className="reset-btn" onClick={resetBooking}>Book Again</button>
  </div>
);

// Parent
const HotelBookingApp = () => {
  const rooms = [
    { id: 1, type: "Single Room", price: 1000, available: true },
    { id: 2, type: "Double Room", price: 1800, available: true },
    { id: 3, type: "Suite", price: 3000, available: true }, // ✅ now available
  ];

  const [selectedRooms, setSelectedRooms] = useState({});
  const [confirmed, setConfirmed] = useState(false);
  
  // Toggle room selection
  const toggleRoom = (room) => {
    setSelectedRooms((prev) => {
      if (prev[room.id]) {
        const newRooms = { ...prev };
        delete newRooms[room.id];
        return newRooms;
      } else {
        return { ...prev, [room.id]: { ...room, checkIn: "", checkOut: "", nights: 0, subtotal: 0 } };
      }
    });
  };

  // Update dates
  const updateDates = (roomId, field, value) => {
    setSelectedRooms((prev) => {
      const room = prev[roomId];
      if (!room) return prev;

      const updatedRoom = { ...room, [field]: value };

      // calculate nights and subtotal
      if (updatedRoom.checkIn && updatedRoom.checkOut) {
        const inDate = new Date(updatedRoom.checkIn);
        const outDate = new Date(updatedRoom.checkOut);
        const diff = (outDate - inDate) / (1000 * 60 * 60 * 24);
        updatedRoom.nights = diff > 0 ? diff : 0;
        updatedRoom.subtotal = updatedRoom.nights * updatedRoom.price;
      } else {
        updatedRoom.nights = 0;
        updatedRoom.subtotal = 0;
      }

      return { ...prev, [roomId]: updatedRoom };
    });
  };

  const reservations = Object.values(selectedRooms);
  const total = reservations.reduce((sum, r) => sum + r.subtotal, 0);

  // Confirm booking
  const confirmBooking = () => {
    if (reservations.length > 0 && total > 0) {
      setConfirmed(true);
    }
  };

  // Reset booking
  const resetBooking = () => {
    setSelectedRooms({});
    setConfirmed(false);
  };

  return (
    <div className="section">
      <h2>🏨 Hotel Room Reservation</h2>

      {!confirmed ? (
        <>
          <div className="card-list">
            {rooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                reservation={selectedRooms[room.id]}
                toggleRoom={toggleRoom}
                updateDates={updateDates}
                isSelected={!!selectedRooms[room.id]}
              />
            ))}
          </div>
          <Summary reservations={reservations} total={total} confirmBooking={confirmBooking} />
        </>
      ) : (
        <SuccessPage reservations={reservations} total={total} resetBooking={resetBooking} />
      )}
    </div>
  );
};

export default HotelBookingApp;
