import { NextRequest, NextResponse } from 'next/server';

import { clearRefreshTokenCookie } from '../utils';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

function clearTokenResponse(req: NextRequest) {
  const response = NextResponse.json({ ok: true });
  clearRefreshTokenCookie(response, req);
  return response;
}

export async function DELETE(req: NextRequest) {
  return clearTokenResponse(req);
}

export async function POST(req: NextRequest) {
  return clearTokenResponse(req);
}
