"use client";

import { useLaunch } from "@/api/launch/use-launch";

export default function LaunchPage() {
  const { data: launch, isError, isLoading } = useLaunch();
  return (
    <div>
      {isError ? "Error" : isLoading ? "Loading..." : JSON.stringify(launch)}
    </div>
  );
}
