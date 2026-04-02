import axios from 'axios';
import type { Event, CreateEventPayload } from './types';

const api = axios.create({ baseURL: '/api' });

export async function createEvent(payload: CreateEventPayload): Promise<Event> {
  const { data } = await api.post<Event>('/events', payload);
  return data;
}

export async function getEvent(id: string): Promise<Event> {
  const { data } = await api.get<Event>(`/events/${id}`);
  return data;
}

export async function submitAvailability(
  eventId: string,
  name: string,
  slots: string[]
): Promise<void> {
  await api.post(`/events/${eventId}/availability`, { name, slots });
}
