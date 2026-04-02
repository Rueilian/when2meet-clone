import { Router, Request, Response } from 'express';
import prisma from '../prisma';

const router = Router();

// POST /api/events — create a new event
router.post('/', async (req: Request, res: Response) => {
  const { name, dates, timeStart, timeEnd } = req.body;
  if (!name || !Array.isArray(dates) || dates.length === 0 || timeStart == null || timeEnd == null) {
    res.status(400).json({ error: 'Missing required fields: name, dates, timeStart, timeEnd' });
    return;
  }
  if (timeStart >= timeEnd) {
    res.status(400).json({ error: 'timeStart must be less than timeEnd' });
    return;
  }
  const event = await prisma.event.create({
    data: { name, dates: JSON.stringify(dates), timeStart, timeEnd },
    include: { availabilities: true },
  });
  res.status(201).json(formatEvent(event));
});

// GET /api/events/:id — get event with all availabilities
router.get('/:id', async (req: Request, res: Response) => {
  const id = req.params['id'] as string;
  const event = await prisma.event.findUnique({
    where: { id },
    include: { availabilities: true },
  });
  if (!event) {
    res.status(404).json({ error: 'Event not found' });
    return;
  }
  res.json(formatEvent(event));
});

// POST /api/events/:id/availability — submit participant availability
router.post('/:id/availability', async (req: Request, res: Response) => {
  const id = req.params['id'] as string;
  const { name, slots } = req.body;
  if (!name || !Array.isArray(slots)) {
    res.status(400).json({ error: 'Missing required fields: name, slots' });
    return;
  }
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) {
    res.status(404).json({ error: 'Event not found' });
    return;
  }
  // Upsert: replace existing availability for the same name
  const existing = await prisma.availability.findFirst({ where: { eventId: id, name } });
  if (existing) {
    await prisma.availability.update({
      where: { id: existing.id },
      data: { slots: JSON.stringify(slots) },
    });
  } else {
    await prisma.availability.create({
      data: { eventId: id, name, slots: JSON.stringify(slots) },
    });
  }
  res.status(200).json({ ok: true });
});

type RawAvailability = { id: string; eventId: string; name: string; slots: string; createdAt: Date };
type RawEvent = {
  id: string; name: string; dates: string; timeStart: number; timeEnd: number;
  createdAt: Date; availabilities: RawAvailability[];
};

function formatEvent(event: RawEvent) {
  return {
    id: event.id,
    name: event.name,
    dates: JSON.parse(event.dates) as string[],
    timeStart: event.timeStart,
    timeEnd: event.timeEnd,
    createdAt: event.createdAt,
    availabilities: event.availabilities.map(a => ({
      id: a.id,
      eventId: a.eventId,
      name: a.name,
      slots: JSON.parse(a.slots) as string[],
      createdAt: a.createdAt,
    })),
  };
}

export default router;

