import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { baseProviders } from './app.config';
import { serverRoutes } from './app.routes.server';

// Configuration serveur: seulement les providers de base, SANS Firebase
// Firebase ne peut pas fonctionner en SSR car il nécessite window/document
const serverConfig: ApplicationConfig = {
  providers: [
    ...baseProviders,
    provideServerRendering(withRoutes(serverRoutes))
  ]
};

export const config = serverConfig;
