import { env, onTheApp } from '@config/env';
import { APP_PATHS } from '@config/site';
import { expect, test } from '@fixtures/test';
import { equals } from '@screenplay/core';
import { Navigate, Wait } from '@screenplay/interactions';
import { CurrentUrl, Visibility } from '@screenplay/questions';
import { LoginPage } from '@ui/index';

/** A signed-out visitor is redirected to sign-in well within this time. */
const REDIRECT_WINDOW_MS = 5_000;

test.skip(env.credentials === undefined, 'E2E_EMAIL and E2E_PASSWORD are not set');

test.describe('Signed-in session', { tag: '@auth' }, () => {
  test('a member with a saved session is not sent back to sign-in', async ({ member }) => {
    await member.attemptsTo(Navigate.to(onTheApp('/')));

    const signInShowsUp = member.attemptsTo(
      Wait.until(Visibility.of(LoginPage.heading), equals(true)).forUpTo(REDIRECT_WINDOW_MS),
    );
    await expect(signInShowsUp).rejects.toThrow(/never met/);

    expect(await member.asks(CurrentUrl.path())).not.toBe(APP_PATHS.signIn);
  });
});
