# maniai-screenplay-e2e

End-to-end tests for the public website of [Mani](https://maniai.com), written with
[Playwright Test](https://playwright.dev) and TypeScript and organised around the
**Screenplay pattern**.

The suite exercises the pages a signed-out visitor can reach: the marketing site and the
app's sign-in and sign-up pages. It is **read-only**: it never submits a form, creates an
account, signs in or books anything.

## Table of contents

- [What the suite covers](#what-the-suite-covers)
- [Getting started](#getting-started)
- [Running the tests](#running-the-tests)
- [Configuration](#configuration)
- [The Screenplay pattern in this project](#the-screenplay-pattern-in-this-project)
- [Extending the suite](#extending-the-suite)
- [Safety rails for a live site](#safety-rails-for-a-live-site)
- [Signed-in scenarios](#signed-in-scenarios)
- [Folder layout](#folder-layout)
- [Reports and CI](#reports-and-ci)
- [Conventions](#conventions)
- [License](#license)

## What the suite covers

| Area          | Spec                                         | What is checked                                                                                               |
| ------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Home page     | `tests/home/home-page.spec.ts`               | Headline and starter form, sign-up calls to action, landmarks and sections, in-page anchors, example filters  |
| Header        | `tests/navigation/header.spec.ts`            | Main destinations, Features and Use cases menus (mouse and keyboard), navigation to Pricing and feature pages |
| Footer        | `tests/navigation/footer.spec.ts`            | Link columns, legal links, and an HTTP check that every header and footer link answers without an error       |
| Mobile menu   | `tests/navigation/mobile-navigation.spec.ts` | Collapsed header, opening and closing the menu, expanding a group, navigating from the menu                   |
| Pricing       | `tests/pricing/pricing.spec.ts`              | Plans, prices and sign-up links, monthly/yearly switch, comparison table, questions and answers               |
| Legal         | `tests/legal/legal-pages.spec.ts`            | Terms and Privacy: title, date, table of contents that matches the sections                                   |
| Cookies       | `tests/consent/cookie-banner.spec.ts`        | Banner for a first-time visitor, declining, reopening the choices, link to the cookie section                 |
| Account pages | `tests/account/sign-in-and-sign-up.spec.ts`  | Fields and options on sign-in and sign-up, links between them, redirect to sign-in when signed out            |
| SEO           | `tests/seo/page-meta.spec.ts`                | Title, description, canonical URL, Open Graph tags, robots.txt, sitemap, 404 page                             |
| Accessibility | `tests/accessibility/accessibility.spec.ts`  | axe-core scan of key pages (no critical violations), skip link                                                |
| Content       | `tests/content/contact-and-blog.spec.ts`     | Contact page and blog index                                                                                   |
| Signed in     | `tests/signed-in/`                           | Optional scaffold, skipped unless credentials are provided                                                    |

Run `npm run test:list` for the full list of scenarios.

## Getting started

Requirements: Node.js 20.19 or newer.

```bash
npm install
npx playwright install chromium
cp .env.example .env   # optional, the defaults target https://maniai.com
```

## Running the tests

| Command                   | What it runs                                                                             |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| `npm test`                | Every project: desktop Chromium and mobile (signed-in projects skip without credentials) |
| `npm run test:chromium`   | Desktop Chromium only                                                                    |
| `npm run test:mobile`     | Scenarios that apply to a phone-sized screen                                             |
| `npm run test:smoke`      | Scenarios tagged `@smoke`                                                                |
| `npm run test:regression` | Scenarios tagged `@regression`                                                           |
| `npm run test:a11y`       | Accessibility scenarios                                                                  |
| `npm run test:auth`       | Signed-in scenarios (needs credentials, see below)                                       |
| `npm run test:headed`     | Desktop Chromium with a visible browser                                                  |
| `npm run test:ui`         | Playwright UI mode                                                                       |
| `npm run report`          | Opens the last HTML report                                                               |
| `npm run typecheck`       | TypeScript, no emit                                                                      |
| `npm run lint`            | ESLint and Prettier check (`npm run lint:fix` to fix both)                               |

### Tags

| Tag            | Meaning                                                              |
| -------------- | -------------------------------------------------------------------- |
| `@smoke`       | Short list of checks that tell whether the site is basically working |
| `@regression`  | Everything else                                                      |
| `@a11y`        | Accessibility scenarios                                              |
| `@mobile`      | Also runs in the `mobile` project                                    |
| `@mobile-only` | Runs only in the `mobile` project                                    |
| `@auth`        | Needs a signed-in session                                            |

### Projects

| Project              | Device             | Runs                                                        |
| -------------------- | ------------------ | ----------------------------------------------------------- |
| `chromium`           | Desktop Chrome     | Every public scenario except `@mobile-only`                 |
| `mobile`             | Pixel 7 (Chromium) | Scenarios tagged `@mobile` or `@mobile-only`                |
| `setup`              | Desktop Chrome     | Signs in and saves the session; skipped without credentials |
| `chromium-signed-in` | Desktop Chrome     | `tests/signed-in/*.spec.ts`; skipped without credentials    |

## Configuration

Settings come from environment variables, read from `.env` by `src/config/env.ts`.
`.env.example` documents each one.

| Variable              | Default                  | Purpose                                                          |
| --------------------- | ------------------------ | ---------------------------------------------------------------- |
| `BASE_URL`            | `https://maniai.com`     | Marketing site under test                                        |
| `APP_URL`             | `https://app.maniai.com` | Web application that serves sign-in and sign-up                  |
| `BLOCK_THIRD_PARTIES` | `true`                   | Drop requests to analytics, ad pixels and the booking calendar   |
| `E2E_EMAIL`           | empty                    | Account for signed-in scenarios                                  |
| `E2E_PASSWORD`        | empty                    | Required together with `E2E_EMAIL` to enable signed-in scenarios |
| `AUTH_STORAGE_STATE`  | `.auth/user.json`        | Where the signed-in session is saved                             |

## The Screenplay pattern in this project

Screenplay describes a test as an **actor** who has **abilities**, performs **tasks** made of
**interactions**, and asks **questions** about what they see. Specs read as a description of
behaviour; the knowledge of how to drive the page lives in small, reusable classes.

| Building block | Where                         | Role                                                                            |
| -------------- | ----------------------------- | ------------------------------------------------------------------------------- |
| Actor          | `src/screenplay/core`         | Who is acting. `attemptsTo(...)` performs activities, `asks(...)` reads state   |
| Ability        | `src/screenplay/abilities`    | What the actor can use, e.g. `BrowseTheWeb` wraps the Playwright `Page`         |
| Interaction    | `src/screenplay/interactions` | One low-level action: `Navigate`, `Click`, `Hover`, `Press`, `Wait`, ...        |
| Task           | `src/screenplay/tasks`        | A business-level step built from interactions: `ViewThePricing`                 |
| Question       | `src/screenplay/questions`    | Reads state: `Text`, `Visibility`, `CurrentUrl`, `LinkTargets`, `PageMeta`, ... |
| Target         | `src/ui`                      | A named, lazily resolved locator: `Pricing.headline`                            |
| Fixture        | `src/fixtures/test.ts`        | Provides `actor` (Maya, a visiting marketer) to every spec                      |

### An example from the suite

The spec says what the visitor does and what should be true afterwards
(`tests/navigation/header.spec.ts`):

```ts
test('the Pricing link opens the pricing page', { tag: ['@smoke'] }, async ({ actor }) => {
  await actor.attemptsTo(ViewThePricing.fromTheHeader());

  expect(await actor.asks(CurrentUrl.ofThePage())).toBe(onTheSite(ViewThePricing.PATH));
  expect(await actor.asks(Visibility.of(Pricing.headline))).toBe(true);
});
```

The task knows how that is done (`src/screenplay/tasks/ViewThePricing.ts`):

```ts
public static fromTheHeader(): ViewThePricing {
  return new ViewThePricing('follows the Pricing link in the header', [
    Click.on(Header.pricingLink),
    Wait.until(CurrentUrl.path(), equals(ViewThePricing.PATH)),
  ]);
}
```

The targets know where things are (`src/ui/Header.ts`):

```ts
public static readonly pricingLink = Target.the('Pricing link in the header').locatedBy((page) =>
  mainNavigation(page).getByRole('link', { name: 'Pricing', exact: true }),
);
```

Every activity and question runs inside `test.step`, so the HTML report narrates the scenario:

```text
Maya opens the Mani home page
  Maya navigates to /
  Maya waits until the visibility of the hero headline equals true
Maya follows the Pricing link in the header
  Maya clicks on the Pricing link in the header
  Maya waits until the path of the current URL equals "/pricing"
  Maya waits until the visibility of the pricing headline equals true
Maya asks for the current URL
Maya asks for the visibility of the pricing headline
```

### Waiting and asserting

- `Wait.until(question, expectation)` synchronises with the page. It polls the question and
  fails with the last answer it saw. Tasks include the waits they need, so a spec can ask its
  questions straight after `attemptsTo`.
- Assertions use Playwright's `expect` on the answers: `expect(await actor.asks(...))`.
- Questions answer once and do not wait, except for Playwright's usual wait for an element
  to exist.
- `Navigate` returns once the document is parsed and its scripts have run, without waiting
  for images and video. `WaitForThePage.toFinishLoading()` is there for the rare scenario
  that needs the full load.

## Extending the suite

### Add a target

Targets live in `src/ui`, one class per page area. Prefer roles, labels and landmarks:

```ts
export class Pricing {
  public static readonly headline = Target.the('pricing headline').locatedBy((page) =>
    page.getByRole('main').getByRole('heading', { level: 1 }),
  );
}
```

Export new classes from `src/ui/index.ts`.

### Add a task

1. Create `src/screenplay/tasks/DoSomething.ts` with a class that extends `Task`.
2. Keep the constructor private and expose static factory methods that read well in a spec.
3. Write `description` in the third person ("opens the pricing page"); it becomes the step title.
4. Compose interactions (and other tasks) in `performAs`, ending with the `Wait` that tells
   the task is done.
5. Export it from `src/screenplay/tasks/index.ts`.

```ts
export class SwitchBilling extends Task {
  public readonly description: string;

  private constructor(private readonly period: BillingPeriod) {
    super();
    this.description = `switches the prices to ${period.toLowerCase()} billing`;
  }

  public static to(period: BillingPeriod): SwitchBilling {
    return new SwitchBilling(period);
  }

  public async performAs(actor: Actor): Promise<void> {
    const option = Pricing.billingOption(this.period);
    await actor.attemptsTo(
      Click.on(option),
      Wait.until(Attribute.named('aria-checked').of(option), equals('true')),
    );
  }
}
```

For a one-off composition there is also `Task.where('does something', ...activities)`.

### Add a question

1. Create `src/screenplay/questions/Something.ts` with a class that extends `Question<T>`.
2. Write `description` as a noun phrase ("the text of the hero headline").
3. Read the state in `answeredBy` through an ability, and return plain data.
4. Export it from `src/screenplay/questions/index.ts`.

```ts
export class Count extends Question<number> {
  public readonly description: string;

  private constructor(private readonly target: Target) {
    super();
    this.description = `the number of ${target.name}`;
  }

  public static of(target: Target): Count {
    return new Count(target);
  }

  public answeredBy(actor: Actor): Promise<number> {
    return BrowseTheWeb.as(actor).locate(this.target).count();
  }
}
```

For a one-off there is also `Question.about('the thing', (actor) => ...)`.

### Add a spec

Put it under `tests/<area>/<name>.spec.ts`, import `test` and `expect` from
`@fixtures/test`, and tag every scenario with `@smoke` or `@regression`. Add `@mobile` when
the scenario also makes sense on a phone.

## Safety rails for a live site

The suite targets production by default, so the fixtures in `src/fixtures/test.ts` add a few
guards:

- **Read-only guard.** Any request to the site or the app that is not a `GET`, `HEAD` or
  `OPTIONS` is stopped, and the scenario that caused it fails. No public scenario needs one.
- **Third parties are blocked.** Requests to analytics, ad pixels, affiliate tracking and the
  embedded demo-booking calendar are dropped (`BLOCK_THIRD_PARTIES`), so test traffic does
  not show up in statistics and the booking tool is never touched.
- **Cookie consent.** By default the actor arrives as a visitor who has already declined
  optional cookies, which keeps the banner out of the way. The consent scenarios switch this
  off with `test.use({ cookieConsent: 'undecided' })` and decline through the banner itself.
  The "Accept" options are never clicked.
- **Low load.** At most 3 workers, 1 retry, and the link check fetches each address once,
  one at a time. The mobile project repeats only the scenarios where the screen size matters.
- **Forms are inspected, not used.** The website-address form on the home page and the
  sign-in and sign-up forms are checked for their fields and targets only.

## Signed-in scenarios

`tests/signed-in/` holds an optional scaffold: an `Authenticate` ability, a `setup` project
that signs in and saves the session with `storageState`, and one `@auth` scenario that reuses
it. Both skip themselves unless `E2E_EMAIL` and `E2E_PASSWORD` are set.

What to know before using it:

- The public sign-in form asks for an **email address only** and offers Google and Apple.
  It has no password field, so `E2E_PASSWORD` is not typed anywhere; it is kept as part of
  the switch that enables these scenarios.
- After the email is submitted the app continues with a confirmation step. That step is not
  automated, because it cannot be observed without really signing in. Run
  `npm run test:auth -- --headed` and complete it by hand; the `setup` project waits up to
  three minutes and then saves the session to `.auth/` (ignored by git).
- The scaffold has been written against the public sign-in page only and has not been run
  with a real account.

## Folder layout

```text
.
├── .github/workflows/e2e.yml     CI: lint, typecheck, list; manual live run
├── playwright.config.ts          Projects, timeouts, reporters
├── src
│   ├── config
│   │   ├── env.ts                Environment variables and URL helpers
│   │   └── site.ts               Facts about the site: plan names, cookie names, blocked hosts
│   ├── fixtures
│   │   └── test.ts               `test` with the actor fixtures and the safety rails
│   ├── screenplay
│   │   ├── core                  Actor, Ability, Activity (Task, Interaction), Question, Expectation
│   │   ├── abilities             BrowseTheWeb, Authenticate
│   │   ├── interactions          Navigate, Click, Fill, Hover, ScrollTo, Focus, Press, Wait, ...
│   │   ├── tasks                 OpenTheHomePage, ViewThePricing, OpenTheLoginPage, ...
│   │   └── questions             Text, Visibility, CurrentUrl, LinkTargets, PageMeta, ...
│   └── ui                        Targets per page area: Header, Hero, Pricing, LoginPage, ...
└── tests
    ├── accessibility
    ├── account
    ├── consent
    ├── content
    ├── home
    ├── legal
    ├── navigation
    ├── pricing
    ├── seo
    └── signed-in
```

Path aliases (`tsconfig.json`): `@config/*`, `@fixtures/*`, `@screenplay/*`, `@ui/*`.

## Reports and CI

- `npm run report` opens the HTML report in `playwright-report/`. Traces are recorded on the
  first retry and screenshots on failure.
- Accessibility scenarios attach the full axe-core result (`axe-results.json`) and list
  findings below critical impact as an annotation, without failing on them.
- The link check attaches `link-check.json` with the status of every address it fetched.
- `.github/workflows/e2e.yml` runs install, lint, typecheck and `npx playwright test --list`
  on every push and pull request. The live suite runs on Chromium only when the workflow is
  started by hand (`workflow_dispatch`), and uploads the HTML report as an artifact.

## Conventions

- Two-space indent, single quotes, semicolons, trailing commas, 100-character lines
  (Prettier); ESLint flat config with typescript-eslint.
- One class per file, PascalCase file names, specs named `*.spec.ts`.
- Classes expose static factory methods and keep their constructors private; members carry
  explicit access modifiers and fields are `readonly`.
- Locators prefer roles, labels and landmarks. Where the page offers none, the reason is
  noted next to the target.
- Assertions describe behaviour and structure rather than marketing copy, which changes often.

## License

[MIT](LICENSE)
