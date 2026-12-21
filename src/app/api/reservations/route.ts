import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const createReservationSchema = z.object({
  guestName: z.string().min(1),
  phone: z.string().min(7),
  partySize: z.number().int().min(1).max(20),
  date: z.string().min(1),
  timeSlot: z.string().min(1),
  notes: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const reservations = await prisma.reservation.findMany({
      orderBy: [{ date: 'asc' }, { timeSlot: 'asc' }],
    });
    return NextResponse.json(reservations);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to load reservations' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createReservationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid reservation data' }, { status: 400 });
    }
    const reservation = await prisma.reservation.create({
      data: {
        guestName: parsed.data.guestName,
        phone: parsed.data.phone,
        partySize: parsed.data.partySize,
        date: parsed.data.date,
        timeSlot: parsed.data.timeSlot,
        notes: parsed.data.notes || null,
      },
    });
    return NextResponse.json(reservation, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to create reservation' }, { status: 500 });
  }
}
