import { NextResponse } from 'next/server';
import crypto from 'crypto';

const SECRET = process.env.VERIFY_SECRET || 'default_secret_for_verification_vip_study_2026';
const VPLINK_API = '64cb3994119c683652e7f241880b1f4b3dda5e37';

export async function POST(req: Request) {
  try {
    const { userId } = await req.json();
    if (!userId) return NextResponse.json({ error: 'Missing userId' }, { status: 400 });

    // Generate token: userId.timestamp.signature
    const timestamp = Date.now();
    const data = `${userId}.${timestamp}`;
    const signature = crypto.createHmac('sha256', SECRET).update(data).digest('hex');
    const token = `${data}.${signature}`;

    // The destination link
    const url = new URL(req.url);
    const baseUrl = `${url.protocol}//${url.host}`;
    const destinationLink = `${baseUrl}/verify/${token}`;

    // Call VPLINK API
    const vplinkUrl = `https://vplink.in/api?api=${VPLINK_API}&url=${encodeURIComponent(destinationLink)}&format=text`;
    
    const response = await fetch(vplinkUrl);
    const shortLink = await response.text();

    if (!shortLink || !shortLink.startsWith('http')) {
      console.error('VPLINK API Error:', shortLink);
      return NextResponse.json({ error: 'Failed to shorten link', details: shortLink }, { status: 500 });
    }

    return NextResponse.json({ shortLink });
  } catch (error) {
    console.error('Generate Token Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
