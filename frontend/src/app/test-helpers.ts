import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import type { EnvironmentProviders, Provider } from '@angular/core';
import { provideRouter } from '@angular/router';

/** `provide*` helpers return `EnvironmentProviders`; classic tokens are `Provider`. */
type TestProvider = Provider | EnvironmentProviders;

/** For specs that render RouterLink / RouterOutlet. */
export const routerTestProviders: TestProvider[] = [provideRouter([])];

/** Router + HttpClient for components that use ApiService and RouterLink. */
export const componentTestProviders: TestProvider[] = [
  ...routerTestProviders,
  provideHttpClient(),
  provideHttpClientTesting(),
];
