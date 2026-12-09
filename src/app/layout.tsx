import type { Metadata, Viewport } from "next";
import { APP_NAME, APP_DESCRIPTION } from '@/config/app';
import { THEME_COLOR } from '@/config/theme';
import { fontVariables } from '@/config/fonts';
import Splash from './_components/Splash';
import '@/styles/global.css';

export const metadata: Metadata = {
  title: {
    default: APP_NAME,
    template: `%s | ${APP_NAME}`
  },
  description: APP_DESCRIPTION,
};

/** Barra de estado y de navegación del sistema con el mismo color que la app. */
export const viewport: Viewport = {
  themeColor: THEME_COLOR,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={fontVariables}>
      <body className="app-body">
        <Splash />
        {children}
      </body>
    </html>
  );
}