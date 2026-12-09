import { onTheApp, onTheSite } from '@config/env';
import { APP_PATHS } from '@config/site';
import { expect, test } from '@fixtures/test';
import { equals } from '@screenplay/core';
import { Click, Navigate, Wait } from '@screenplay/interactions';
import { Attribute, CurrentUrl, LinkTargets, Visibility } from '@screenplay/questions';
import {
  OpenTheHomePage,
  OpenTheLegalPage,
  OpenTheLoginPage,
  OpenTheSignUpPage,
} from '@screenplay/tasks';
import { LoginPage, SignUpPage } from '@ui/index';

// These scenarios look at the forms only. Nothing is typed into them and nothing is submitted.
test.describe('Sign-in and sign-up pages', () => {
  test(
    'the sign-in page asks for an email address and offers Google and Apple',
    { tag: ['@smoke', '@mobile'] },
    async ({ actor }) => {
      // The Google and Apple options arrive a moment after the rest of the form.
      await actor.attemptsTo(
        OpenTheLoginPage.directly(),
        Wait.until(Visibility.of(LoginPage.googleButton), equals(true)),
      );

      expect(await actor.asks(Visibility.of(LoginPage.emailField))).toBe(true);
      expect(await actor.asks(Attribute.named('autocomplete').of(LoginPage.emailField))).toBe(
        'email',
      );
      expect(await actor.asks(Visibility.of(LoginPage.submitButton))).toBe(true);
      expect(await actor.asks(Visibility.of(LoginPage.googleButton))).toBe(true);
      expect(await actor.asks(Visibility.of(LoginPage.appleButton))).toBe(true);

      expect(await actor.asks(LinkTargets.of(LoginPage.signUpLink))).toEqual([
        onTheApp(APP_PATHS.signUp),
      ]);
    },
  );

  test(
    'the sign-up page asks for an email address and links the legal terms',
    { tag: ['@smoke'] },
    async ({ actor }) => {
      await actor.attemptsTo(
        OpenTheSignUpPage.directly(),
        Wait.until(Visibility.of(SignUpPage.googleButton), equals(true)),
      );

      expect(await actor.asks(Visibility.of(SignUpPage.emailField))).toBe(true);
      expect(await actor.asks(Visibility.of(SignUpPage.continueButton))).toBe(true);
      expect(await actor.asks(Visibility.of(SignUpPage.googleButton))).toBe(true);
      expect(await actor.asks(Visibility.of(SignUpPage.appleButton))).toBe(true);
      expect(await actor.asks(Attribute.named('aria-checked').of(SignUpPage.marketingOptOut))).toBe(
        'false',
      );

      expect(await actor.asks(LinkTargets.of(SignUpPage.termsLink))).toEqual([
        onTheSite(OpenTheLegalPage.TERMS_PATH),
      ]);
      expect(await actor.asks(LinkTargets.of(SignUpPage.privacyLink))).toEqual([
        onTheSite(OpenTheLegalPage.PRIVACY_PATH),
      ]);
      expect(await actor.asks(LinkTargets.of(SignUpPage.signInLink))).toEqual([
        onTheApp(APP_PATHS.signIn),
      ]);
    },
  );

  test(
    'a visitor can move between sign-in and sign-up',
    { tag: ['@regression'] },
    async ({ actor }) => {
      await actor.attemptsTo(
        OpenTheLoginPage.directly(),
        Click.on(LoginPage.signUpLink),
        Wait.until(Visibility.of(SignUpPage.heading), equals(true)),
      );
      expect(await actor.asks(CurrentUrl.ofThePage())).toBe(onTheApp(APP_PATHS.signUp));

      await actor.attemptsTo(
        Click.on(SignUpPage.signInLink),
        Wait.until(Visibility.of(LoginPage.heading), equals(true)),
      );
      expect(await actor.asks(CurrentUrl.ofThePage())).toBe(onTheApp(APP_PATHS.signIn));
    },
  );

  test(
    'Log in in the site header leads to the sign-in page',
    { tag: ['@regression'] },
    async ({ actor }) => {
      await actor.attemptsTo(OpenTheHomePage.asAVisitor(), OpenTheLoginPage.fromTheHeader());

      expect(await actor.asks(CurrentUrl.ofThePage())).toBe(onTheApp(APP_PATHS.signIn));
    },
  );

  test(
    'opening the app while signed out leads to sign-in and remembers the destination',
    { tag: ['@regression'] },
    async ({ actor }) => {
      await actor.attemptsTo(
        Navigate.to(onTheApp(APP_PATHS.studio)),
        Wait.until(Visibility.of(LoginPage.heading), equals(true)),
      );

      const landedOn = new URL(await actor.asks(CurrentUrl.ofThePage()));
      expect(landedOn.pathname).toBe(APP_PATHS.signIn);
      expect(landedOn.searchParams.get('next')).toBe(APP_PATHS.studio);
    },
  );
});
