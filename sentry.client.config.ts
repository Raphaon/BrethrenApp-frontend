import * as Sentry from '@sentry/nextjs';

const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (SENTRY_DSN) {
  Sentry.init({
    dsn: SENTRY_DSN,
    environment: process.env.NEXT_PUBLIC_ENV ?? 'production',

    // Taux de capture des erreurs (1.0 = 100% pendant les tests)
    tracesSampleRate: 1.0,

    // Replay de session : enregistre ce que faisait l'utilisateur avant le crash
    replaysOnErrorSampleRate: 1.0, // 100% des sessions avec erreur
    replaysSessionSampleRate: 0.1, // 10% des sessions normales

    integrations: [
      Sentry.replayIntegration({
        // Masquer les données sensibles dans le replay
        maskAllText: false,
        blockAllMedia: false,
        maskAllInputs: true, // masque tous les champs de saisie
      }),
    ],

    // Ne pas envoyer en développement local
    enabled: process.env.NODE_ENV === 'production',

    // Ignorer les erreurs sans conséquence
    ignoreErrors: [
      'ResizeObserver loop limit exceeded',
      'ResizeObserver loop completed with undelivered notifications',
      'Network request failed',
      /^Loading chunk \d+ failed/,
      'AbortError',
    ],

    beforeSend(event) {
      // Ne pas envoyer les erreurs 401/403 (utilisateur non connecté) — pas des bugs
      const statusCode = event.extra?.statusCode as number | undefined;
      if (statusCode === 401 || statusCode === 403) return null;
      return event;
    },
  });
}
