// providers/index.tsx
import { ThemeProvider } from "@/components/theme-provider";
import QueryProvider from "./QueryProvider";

type Props = { children: React.ReactNode };

const Providers = ({ children }: Props) => (
  <QueryProvider>
    <ThemeProvider>{children}</ThemeProvider>
  </QueryProvider>
);

export default Providers;
