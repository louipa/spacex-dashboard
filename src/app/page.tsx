"use client";

import { useLaunches } from "../api/launch/use-launches";

interface Launch {
  id: string;
}

export default function Home() {
  const { data: launches } = useLaunches();
  return <div>{JSON.stringify(launches)}</div>;
}
