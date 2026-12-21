import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const items = await prisma.menuItem.findMany({
      where: category && category !== 'All' ? { category } : undefined,
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
    return NextResponse.json(items);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to load menu' }, { status: 500 });
  }
}
