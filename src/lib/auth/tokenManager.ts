export async function setRefreshTokenCookie(refreshToken: string): Promise<void> {
  const res = await fetch('/api/auth/set-token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
    credentials: 'same-origin',
    cache: 'no-store',
  });

  if (!res.ok) {
    const data = await readError(res);
    throw new Error(data ?? 'Impossible de securiser la session.');
  }
}

export async function clearRefreshTokenCookie(): Promise<void> {
  await fetch('/api/auth/clear-token', { method: 'DELETE', credentials: 'same-origin', cache: 'no-store' });
}

export async function revokeRefreshToken(accessToken: string): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export async function refreshAccessToken(): Promise<string | null> {
  const res = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'same-origin', cache: 'no-store' });
  if (!res.ok) return null;
  const data = await res.json() as { accessToken: string };
  return data.accessToken;
}

async function readError(response: Response): Promise<string | null> {
  try {
    const data = (await response.json()) as { message?: string };
    return data.message ?? null;
  } catch {
    return null;
  }
}
