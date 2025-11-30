"use client";
import { Starlink } from "@/api/starlink/starlink-query-keys";
import { useStarlinks } from "@/api/starlink/use-starlinks";
import { Dialog } from "@/components/Dialog";
import { Earth } from "@/components/Earth";
import { ErrorMessage } from "@/components/ErrorMessage";
import { Loading } from "@/components/Loading";
import { Canvas } from "@react-three/fiber";
import Link from "next/link";
import { Suspense, useState } from "react";

export default function Map() {
  const { data: starlinks, isLoading, isError } = useStarlinks();
  const [selectedStarlink, setSelectedStarlink] = useState<Starlink | null>(
    null
  );

  const handleStarlinkClick = (starlink: Starlink) => {
    setSelectedStarlink(starlink);
  };

  const handleClose = () => {
    setSelectedStarlink(null);
  };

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
              className="text-green-400 hover:text-green-300 hover:underline transition-colors absolute top-4 left-4 cursor-pointer z-10"
            >
              &larr; Back to Dashboard
            </Link>
            {selectedStarlink && (
              <Dialog open={selectedStarlink !== null} onClose={handleClose}>
                <h1>{selectedStarlink.spaceTrack.OBJECT_NAME}</h1>
              </Dialog>
            )}
            <Canvas
              camera={{ zoom: 1, position: [12000, 0, 5000], far: 20000 }}
              frameloop="always"
            >
              <Suspense fallback={null}>
                <Earth
                  starlinks={starlinks ?? []}
                  onStarlinkClick={handleStarlinkClick}
                />
              </Suspense>
            </Canvas>
          </>
        )}
      </div>
    </>
  );
}
