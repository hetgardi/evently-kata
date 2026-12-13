/**
 * App.tsx — Root Application Component
 *
 * Composes application-wide providers, routing
 * and global notification rendering.
 */

import { Toaster } from "sonner";
import { AppProviders } from "@/app/providers";
import { AppRouter } from "@/routes/AppRouter";

function App() {
  return (
    <AppProviders>
      <AppRouter />
      <Toaster position="top-right" richColors />
    </AppProviders>
  );
}

export default App;
