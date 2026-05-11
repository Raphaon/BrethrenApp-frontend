import { NextRequest, NextResponse } from 'next/server';

import { forbiddenOriginResponse, isRequestOriginAllowed, setRefreshTokenCookie } from '../utils';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  if (!isRequestOriginAllowed(req)) {
    return forbiddenOriginResponse();
  }

  let body: { refreshToken?: string };
  try {
    body = (await req.json()) as { refreshToken?: string };
  } catch {
    return NextResponse.json({ ok: false, message: 'Requete invalide' }, { status: 400 });
  }

  const refreshToken = body.refreshToken?.trim();

  if (!refreshToken) {
    return NextResponse.json({ ok: false, message: 'Refresh token manquant' }, { status: 400 });
  }

  const response = NextResponse.json({ ok: true });
  setRefreshTokenCookie(response, refreshToken, req);
  return response;
}
