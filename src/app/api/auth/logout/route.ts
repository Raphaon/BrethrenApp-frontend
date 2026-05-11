import { NextRequest, NextResponse } from 'next/server';

import { clearRefreshTokenCookie, getBackendUrl, REFRESH_TOKEN_COOKIE } from '../utils';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const refreshToken = req.cookies.get(REFRESH_TOKEN_COOKIE)?.value;

  const response = NextResponse.json({ ok: true });
  clearRefreshTokenCookie(response, req);

  if (!refreshToken) return response;

  const backendUrl = getBackendUrl();
  if (!backendUrl) return response;

  const authorization = req.headers.get('authorization') ?? '';

  try {
    await fetch(`${backendUrl}/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authorization ? { Authorization: authorization } : {}),
      },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    });
  } catch {
    // The browser cookie is already cleared, so logout can stay idempotent.
  }

  return response;
}
