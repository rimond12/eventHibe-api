export interface ISignupPayload {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
}


export interface ILoginPayload {
  email: string;
  password: string;
}