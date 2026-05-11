import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export const REFRESH_TOKEN_COOKIE = 'refreshToken';

const LOCAL_DEV_HOSTS = new Set(['localhost', '127.0.0.1', '::1']);
const REFRESH_TOKEN_MAX_AGE = 60 * 60 * 24 * 7;

function asUrl(value?: string | null): URL | null {
  if (!value) return null;

  try {
    return new URL(value);
  } catch {
    return null;
  }
}

function hostnameOf(url: URL): string {
  return url.hostname.replace(/^\[|\]$/g, '').toLowerCase();
}

function portOf(url: URL): string {
  if (url.port) return url.port;
  return url.protocol === 'https:' ? '443' : '80';
}

function isSameOrigin(left: URL, right: URL): boolean {
  return left.protocol === right.protocol && hostnameOf(left) === hostnameOf(right) && portOf(left) === portOf(right);
}

function isLocalDevAlias(left: URL, right: URL): boolean {
  return LOCAL_DEV_HOSTS.has(hostnameOf(left)) && LOCAL_DEV_HOSTS.has(hostnameOf(right)) && portOf(left) === portOf(right);
}

function shouldUseSecureCookie(req?: NextRequest): boolean {
  const forwardedProto = req?.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const requestProtocol = forwardedProto ?? asUrl(req?.url)?.protocol.replace(':', '');

  if (requestProtocol) {
    return requestProtocol === 'https';
  }

  return process.env.NODE_ENV === 'production';
}

export function isRequestOriginAllowed(req: NextRequest): boolean {
  const origin = asUrl(req.headers.get('origin'));
  if (!origin) return true;

  const requestUrl = asUrl(req.url);
  const configuredAppUrl = asUrl(process.env.NEXT_PUBLIC_APP_URL);

  if (requestUrl && isSameOrigin(origin, requestUrl)) return true;
  if (configuredAppUrl && isSameOrigin(origin, configuredAppUrl)) return true;

  if (requestUrl && isLocalDevAlias(origin, requestUrl)) return true;
  if (configuredAppUrl && isLocalDevAlias(origin, configuredAppUrl)) return true;

  return false;
}

export function forbiddenOriginResponse() {
  return NextResponse.json({ ok: false, message: 'Origine non autorisee' }, { status: 403 });
}

export function setRefreshTokenCookie(response: NextResponse, refreshToken: string, req?: NextRequest) {
  response.cookies.set(REFRESH_TOKEN_COOKIE, refreshToken, {
    httpOnly: true,
    secure: shouldUseSecureCookie(req),
    sameSite: 'strict',
    path: '/',
    maxAge: REFRESH_TOKEN_MAX_AGE,
  });
}

export function clearRefreshTokenCookie(response: NextResponse, req?: NextRequest) {
  response.cookies.set(REFRESH_TOKEN_COOKIE, '', {
    httpOnly: true,
    secure: shouldUseSecureCookie(req),
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  });
}

export function getBackendUrl(): string | null {
  return process.env.BACKEND_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL ?? null;
}
