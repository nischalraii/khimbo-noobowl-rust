import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';
import { configureEcho } from '@laravel/echo-react';

type RuntimeReverb = {
    key?: string;
    host?: string;
    port?: number;
    scheme?: string;
};

declare global {
    interface Window {
        __KHIMBO_REVERB__?: RuntimeReverb | null;
    }
}

const runtimeReverb = typeof window === 'undefined' ? null : window.__KHIMBO_REVERB__;

configureEcho({
    broadcaster: 'reverb',
    namespace: false,
    ...(runtimeReverb?.key
        ? {
              key: runtimeReverb.key,
              wsHost: runtimeReverb.host,
              wsPort: runtimeReverb.port,
              wssPort: runtimeReverb.port,
              forceTLS: runtimeReverb.scheme === 'https',
          }
        : {}),
});

void createInertiaApp({
    serverHead: true,
    progress: {
        color: '#F53003',
    },
});

if (import.meta.env.DEV && typeof document !== 'undefined') {
    document.addEventListener('laravel:restarted', (event) => {
        event.preventDefault();
        router.reload();
    });
}
