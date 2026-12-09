import { env } from '@config/env';
import { expect, test as setup } from '@fixtures/test';
import { SaveTheSession } from '@screenplay/interactions';
import { Visibility } from '@screenplay/questions';
import { SignIn } from '@screenplay/tasks';
import { LoginPage } from '@ui/index';

setup.skip(env.credentials === undefined, 'E2E_EMAIL and E2E_PASSWORD are not set');

setup('sign in and save the session', { tag: '@auth' }, async ({ member }) => {
  // Leaves room for the confirmation step, which has to be completed by hand (see SignIn).
  setup.setTimeout(240_000);

  await member.attemptsTo(SignIn.withStoredCredentials());
  expect(await member.asks(Visibility.of(LoginPage.heading))).toBe(false);

  await member.attemptsTo(SaveTheSession.to(env.authStorageState));
});
