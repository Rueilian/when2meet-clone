export interface Event {
  id: string;
  name: string;
  dates: string[];      // ISO date strings "YYYY-MM-DD"
  timeStart: number;    // minutes from midnight
  timeEnd: number;      // minutes from midnight
  createdAt: string;
  availabilities: Availability[];
}

export interface Availability {
  id: string;
  eventId: string;
  name: string;
  slots: string[];      // "YYYY-MM-DD HH:mm"
  createdAt: string;
}

export interface CreateEventPayload {
  name: string;
  dates: string[];
  timeStart: number;
  timeEnd: number;
}
