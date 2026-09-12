import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const rawNumber = process.env.WHATSAPP_NUMBER || '9199060755890';
  const cleanNumber = rawNumber.replace(/[^0-9]/g, '');
  const message = encodeURIComponent("Hi Parmbeer, let's talk about content.");
  const destination = `https://wa.me/${cleanNumber}?text=${message}`;
  
  return NextResponse.redirect(destination, 307);
}
