import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const email = process.env.CONTACT_EMAIL || 'parmbeeredits@gmail.com';
  const subject = encodeURIComponent("Let's talk about content");
  const destination = `mailto:${email}?subject=${subject}`;
  
  return NextResponse.redirect(destination, 307);
}
