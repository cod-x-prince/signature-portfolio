import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const destination = process.env.BOOKING_URL || 'https://cal.com/parmbeeredits';
  return NextResponse.redirect(destination, 307);
}
