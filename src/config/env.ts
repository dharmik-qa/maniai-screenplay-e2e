import path from 'node:path';

import dotenv from 'dotenv';

dotenv.config({ quiet: true });

export interface Credentials {
  readonly email: string;
  readonly password: string;
}

export interface Environment {
  /** Marketing site under test. */
  readonly baseUrl: string;
  /** Web application that hosts the sign-in and sign-up pages. */
  readonly appUrl: string;
  readonly isCi: boolean;
  /** Present only when both E2E_EMAIL and E2E_PASSWORD are set. */
  readonly credentials: Credentials | undefined;
  readonly authStorageState: string;
  readonly blockThirdParties: boolean;
}

const DEFAULTS = {
  baseUrl: 'https://maniai.com',
  appUrl: 'https://app.maniai.com',
  authStorageState: '.auth/user.json',
} as const;

function text(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value === undefined || value === '' ? undefined : value;
}

function flag(name: string, fallback: boolean): boolean {
  const value = text(name)?.toLowerCase();
  return value === undefined ? fallback : ['1', 'true', 'yes', 'on'].includes(value);
}

function origin(name: string, fallback: string): string {
  const value = text(name) ?? fallback;
  try {
    return new URL(value).href.replace(/\/+$/, '');
  } catch {
    throw new Error(`${name} must be an absolute URL, received "${value}"`);
  }
}

function credentials(): Credentials | undefined {
  const email = text('E2E_EMAIL');
  const password = text('E2E_PASSWORD');
  return email !== undefined && password !== undefined ? { email, password } : undefined;
}

const baseUrl = origin('BASE_URL', DEFAULTS.baseUrl);
const appUrl = origin('APP_URL', DEFAULTS.appUrl);

export const env: Environment = {
  baseUrl,
  appUrl,
  isCi: flag('CI', false),
  credentials: credentials(),
  authStorageState: path.resolve(text('AUTH_STORAGE_STATE') ?? DEFAULTS.authStorageState),
  blockThirdParties: flag('BLOCK_THIRD_PARTIES', true),
};

/** Absolute URL of a path on the marketing site. */
export function onTheSite(pathname = '/'): string {
  return new URL(pathname, `${env.baseUrl}/`).href;
}

/** Absolute URL of a path on the web application. */
export function onTheApp(pathname = '/'): string {
  return new URL(pathname, `${env.appUrl}/`).href;
}
