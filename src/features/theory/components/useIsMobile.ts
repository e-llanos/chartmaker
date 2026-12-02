import { useSyncExternalStore } from 'react';

const MOBILE = '(max-width: 720px)';

function subscribe(callback: () => void) {
    const media = window.matchMedia(MOBILE);
    media.addEventListener('change', callback);
    return () => media.removeEventListener('change', callback);
}

/** En el servidor siempre es falso; en el navegador sigue el ancho de la pantalla. */
export function useIsMobile() {
    return useSyncExternalStore(
        subscribe,
        () => window.matchMedia(MOBILE).matches,
        () => false,
    );
}