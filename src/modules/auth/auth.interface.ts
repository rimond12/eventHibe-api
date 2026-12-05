export interface ISignupPayload {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
}