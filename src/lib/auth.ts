import { cookies } from 'next/headers';

const AUTH_COOKIE_NAME = 'book_scraper_auth';
const AUTH_TOKEN = 'authenticated';

export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get(AUTH_COOKIE_NAME);
  return authCookie?.value === AUTH_TOKEN;
}

export function validatePassword(password: string): boolean {
  const correctPassword = process.env.APP_PASSWORD;
  if (!correctPassword) {
    console.warn('APP_PASSWORD not set in environment variables');
    return false;
  }
  return password === correctPassword;
}

export { AUTH_COOKIE_NAME, AUTH_TOKEN };
