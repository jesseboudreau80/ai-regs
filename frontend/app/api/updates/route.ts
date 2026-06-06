export const runtime = 'nodejs';
export const revalidate = 21600; // 6 hours

import { NextResponse } from 'next/server';
import { fetchAllFeeds } from '@/lib/rssParser';

export async function GET() {
  try {
    const items = await fetchAllFeeds();
    return NextResponse.json(items);
  } catch {
    return NextResponse.json([], { status: 500 });
  }
}
