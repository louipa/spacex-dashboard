"use client";
import { useStarlinks } from "@/api/starlink/use-starlinks";
import { Earth } from "@/components/Earth";
import { ErrorMessage } from "@/components/ErrorMessage";
import { Loading } from "@/components/Loading";
import { Canvas } from "@react-three/fiber";
import Link from "next/link";
import { Suspense } from "react";

export default function Map() {
  const { data: starlinks, isLoading, isError } = useStarlinks();

  return (
    <>
      <div className="h-screen w-screen bg-black">
        {isLoading ? (
          <Loading />
        ) : isError ? (
          <ErrorMessage />
        ) : (
          <>
            <Link
              href="/"
              className="text-green-400 hover:text-green-300 hover:underline transition-colors absolute top-4 left-4 z-10"
            >
              &larr; Retour au tableau de bord
            </Link>
            <Canvas
              camera={{ zoom: 1, position: [12000, 0, 5000], far: 20000 }}
              frameloop="always"
            >
              <Suspense fallback={null}>
                <Earth starlinks={starlinks ?? []} />
              </Suspense>
            </Canvas>
          </>
        )}
      </div>
    </>
  );
}
