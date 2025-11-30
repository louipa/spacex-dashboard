"use client";
import ReactQueryProvider from "./react-query-provider";
import { CrtProvider } from "./use-crt";

export default function AppProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CrtProvider>
      <ReactQueryProvider>{children}</ReactQueryProvider>
    </CrtProvider>
  );
}
