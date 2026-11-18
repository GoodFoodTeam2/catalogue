import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export const SWAGGER_PATH = 'docs';

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('GoodFood — Catalogue')
    .setDescription(
      [
        'Consultation des restaurants et de leurs produits, et back-office de gestion de la carte et des fournisseurs.',
        '',
        '**Back-office : authentification provisoire.** En attente de validation de la méthode côté microservice Auth, ' +
          'les routes `/v1/back-office/...` vérifient un jeton JWT (RS256, claims `sub` et `role`). ' +
          'Ce fonctionnement risque de changer. En développement : `npm run auth:dev-token -- --restaurant <slug>` ' +
          'puis bouton **Authorize**.',
      ].join('\n'),
    )
    .setVersion('1')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description: 'Jeton du service Auth (provisoire)',
    })
    .build();

  SwaggerModule.setup(SWAGGER_PATH, app, () =>
    SwaggerModule.createDocument(app, config),
  );
}
