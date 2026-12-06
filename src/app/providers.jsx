"use client";

/**
 * AppProviders - the client half of the root layout.
 *
 * The root layout must stay a Server Component so it can export
 * generateMetadata() (a client component cannot). Everything that needs state,
 * context or browser APIs lives here instead: the provider tree and the motion
 * layer. Nothing in this file renders chrome - LayoutContent does that.
 */
import { ThemeProvider } from "next-themes";
import { LanguageProvider } from "@/components/contexts/LanguageContext";
import { DeviceProvider } from "@/components/contexts/DeviceContext";
import { ManagerProvider } from "@/components/contexts/ManagerContext";
import ThemeInitializer from "@/components/others/ThemeInitializer";
import { TypographyProvider } from "@/components/contexts/TypographyContext";
import HydrationSafeWrapper from "@/components/others/HydrationSafeWrapper";
import LayoutContent from "@/components/shell/LayoutContent";
import ServiceWorkerRegistrar from "@/components/others/ServiceWorkerRegistrar";
import InstallPrompt from "@/components/others/InstallPrompt";
import LangAttribute from "@/components/others/LangAttribute";
import HoverMotion from "@/components/animations/HoverMotion";
import ScrollProgress from "@/components/animations/ScrollProgress";
import PointerMotion from "@/components/animations/PointerMotion";
import ButtonMotion from "@/components/animations/ButtonMotion";
import ListReveal from "@/components/animations/ListReveal";

// Theme behaviour for the whole app. A generated app only needs to touch this
// block: "light" is the product default, dark follows the OS unless the user has
// chosen one, and both themes are declared so next-themes can pre-render the
// right class before paint.
const THEME_SETTINGS = {
  attribute: "class",
  defaultTheme: "light",
  enableSystem: true,
  disableTransitionOnChange: false,
  storageKey: "theme",
  themes: ["light", "dark"],
};

export default function AppProviders({ children }) {
  return (
    <LanguageProvider>
      <LangAttribute />
      <ThemeProvider {...THEME_SETTINGS}>
        <ThemeInitializer />
        <ManagerProvider>
          <DeviceProvider>
            <TypographyProvider>
              <HydrationSafeWrapper>
                <LayoutContent>{children}</LayoutContent>
                <ServiceWorkerRegistrar />
                <InstallPrompt />
                <HoverMotion />
      <ScrollProgress />
                <PointerMotion />
                <ButtonMotion />
                <ListReveal />
              </HydrationSafeWrapper>
            </TypographyProvider>
          </DeviceProvider>
        </ManagerProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}
