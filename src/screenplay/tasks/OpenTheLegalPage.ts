import { equals, Task } from '@screenplay/core';
import type { Actor } from '@screenplay/core';
import { Navigate, Wait } from '@screenplay/interactions';
import { Visibility } from '@screenplay/questions';
import { LegalPage } from '@ui/LegalPage';

export class OpenTheLegalPage extends Task {
  public static readonly TERMS_PATH = '/terms';
  public static readonly PRIVACY_PATH = '/privacy';

  public readonly description: string;

  private constructor(
    documentName: string,
    private readonly path: string,
  ) {
    super();
    this.description = `opens the ${documentName}`;
  }

  public static terms(): OpenTheLegalPage {
    return new OpenTheLegalPage('Terms of service', OpenTheLegalPage.TERMS_PATH);
  }

  public static privacyPolicy(): OpenTheLegalPage {
    return new OpenTheLegalPage('Privacy policy', OpenTheLegalPage.PRIVACY_PATH);
  }

  public async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Navigate.to(this.path),
      Wait.until(Visibility.of(LegalPage.title), equals(true)),
    );
  }
}
