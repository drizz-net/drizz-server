export type BookingStatus = "pending" | "confirmed" | "cancelled";

export type Booking = {
  id: string;
  name: string;
  email: string;
  date: string;
  time: string;
  service: string;
  status: BookingStatus;
  createdAt: string;
};

export type CreateBookingBody = {
  name: string;
  email: string;
  date: string;
  time: string;
  service: string;
};
