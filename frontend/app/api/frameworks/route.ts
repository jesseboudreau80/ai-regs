export const runtime = 'nodejs';
export const revalidate = 300;

import { NextRequest, NextResponse } from 'next/server';

const BACKEND = process.env.BACKEND_URL ?? 'http://127.0.0.1:8119';

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams.toString();
  const url = `${BACKEND}/api/v1/frameworks${params ? `?${params}` : ''}`;
  try {
    const res = await fetch(url, { next: { revalidate: 300 } });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json([], { status: 502 });
  }
}
