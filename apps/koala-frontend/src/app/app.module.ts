import { inject, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppComponent } from './app.component';
import { HttpClient, HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { WebSocketLink } from '@apollo/client/link/ws';

import { provideApollo } from 'apollo-angular';
import { HttpLink } from 'apollo-angular/http';
import { ApolloLink, InMemoryCache } from '@apollo/client';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { AppRoutingModule } from './app-routing.module';
import { CoreModule } from './core/core.module';

import { environment } from '../environments/environment';

import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import localeEn from '@angular/common/locales/en';
import localeDe from '@angular/common/locales/de';
import localeFr from '@angular/common/locales/fr';
import { SharedModule } from './shared/shared.module';
import { AuthModule } from './features/auth/auth.module';
import { LayoutComponent } from './layout.component';
import { ToastModule } from 'primeng/toast';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { AuthInterceptor } from './features/auth/http-interceptors/auth-interceptor';
import { getMainDefinition } from '@apollo/client/utilities';
import { OperationDefinitionNode } from 'graphql';
import { APP_BASE_HREF, registerLocaleData } from '@angular/common';
import { AccessTokenService } from './features/auth/services/access-token.service';
import { providePrimeNG } from 'primeng/config';
import { KoalaPreset } from './koala-theme';

export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, 'assets/i18n/');
}

@NgModule({
  declarations: [
    AppComponent,
    LayoutComponent,
  ],
  imports: [
    BrowserModule,
    CoreModule,
    SharedModule,
    AuthModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [
          HttpClient,
        ],
      },
    }),
    ToastModule,
    ConfirmDialogModule,
  ],
  providers: [
    [
      { provide: APP_BASE_HREF, useValue: '/app/' },
    ],
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    provideApollo(() => {
      const httpLink = inject(HttpLink);
      const accessTokenService = inject(AccessTokenService);

      // Create a WebSocket link:
      const ws = new WebSocketLink({
        uri: environment.wsBaseUrl + '/graphql',
        options: {
          reconnect: true,
          connectionParams: () => {
            return {
              headers: {
                Authorization: `Bearer ${accessTokenService.getAccessToken()}`,
              },
            };
          },
        },
      });

      const uri: string = environment.graphqlBaseUrl + '/graphql';
      const http = httpLink.create({
        uri: uri,
      });

      const link = ApolloLink.split(
        // split based on operation type
        ({ query }) => {
          const { kind, operation } = getMainDefinition(query) as OperationDefinitionNode;
          return kind === 'OperationDefinition' && operation === 'subscription';
        },
        ws,
        http
      );

      return {
        cache: new InMemoryCache(),
        link: link,
      };
    }),
    MessageService,
    ConfirmationService,
    provideHttpClient(withInterceptorsFromDi()),
    providePrimeNG({
      ripple: true,
      theme: {
        preset: KoalaPreset,
        options: {
          // the app has no dark mode
          darkModeSelector: 'none',
          // put the PrimeNG styles into a CSS layer, so that the styles of the app override them
          cssLayer: { name: 'primeng' },
        },
      },
    }),
  ],
  bootstrap: [
    AppComponent,
  ],
})
export class AppModule {
  constructor() {
    registerLocaleData(localeEn, 'en');
    registerLocaleData(localeDe, 'de');
    registerLocaleData(localeFr, 'fr');
  }
}
