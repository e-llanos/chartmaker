import { Anton, Inter } from 'next/font/google';

/**
 * Las fuentes de la app. Para cambiarlas, se cambian aquí; el resto del CSS solo conoce
 * los roles «título» y «texto» (ver tokens.css).
 */
const display = Anton({ weight: '400', subsets: ['latin'], variable: '--next-font-display', display: 'swap' });
const text = Inter({ subsets: ['latin'], variable: '--next-font-text', display: 'swap' });

/** Clases que declaran las variables de las fuentes; van en <html>. */
export const fontVariables = `${display.variable} ${text.variable}`;