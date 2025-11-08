"use client";
import ReactQueryProvider from "./react-query-provider";

export default function AppProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ReactQueryProvider>{children}</ReactQueryProvider>;
}
