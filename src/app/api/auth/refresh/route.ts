import { NextRequest, NextResponse } from 'next/server';

import {
  clearRefreshTokenCookie,
  forbiddenOriginResponse,
  getBackendUrl,
  isRequestOriginAllowed,
  REFRESH_TOKEN_COOKIE,
  setRefreshTokenCookie,
} from '../utils';

type RefreshPayload = {
  data?: {
    accessToken?: string;
    refreshToken?: string;
  };
  accessToken?: string;
  refreshToken?: string;
  message?: string;
};

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

async function readJson(response: Response): Promise<RefreshPayload> {
  try {
    return (await response.json()) as RefreshPayload;
  } catch {
    return {};
  }
}

export async function POST(req: NextRequest) {
  if (!isRequestOriginAllowed(req)) {
    return forbiddenOriginResponse();
  }

  const refreshToken = req.cookies.get(REFRESH_TOKEN_COOKIE)?.value;

  if (!refreshToken) {
    return NextResponse.json({ message: 'Aucune session active' }, { status: 401 });
  }

  const backendUrl = getBackendUrl();
  if (!backendUrl) {
    return NextResponse.json({ message: 'Configuration API manquante' }, { status: 500 });
  }

  try {
    const backendRes = await fetch(`${backendUrl}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    });
    const payload = await readJson(backendRes);

    if (!backendRes.ok) {
      const clearRes = NextResponse.json(
        { message: payload.message ?? 'Session expiree' },
        { status: backendRes.status },
      );
      clearRefreshTokenCookie(clearRes, req);
      return clearRes;
    }

    const accessToken = payload.data?.accessToken ?? payload.accessToken;
    const nextRefreshToken = payload.data?.refreshToken ?? payload.refreshToken ?? refreshToken;

    if (!accessToken) {
      const clearRes = NextResponse.json({ message: 'Access token absent' }, { status: 502 });
      clearRefreshTokenCookie(clearRes, req);
      return clearRes;
    }

    const response = NextResponse.json({ accessToken });
    setRefreshTokenCookie(response, nextRefreshToken, req);
    return response;
  } catch {
    const errRes = NextResponse.json({ message: 'Service auth indisponible' }, { status: 503 });
    clearRefreshTokenCookie(errRes, req);
    return errRes;
  }
}
