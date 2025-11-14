"use client";
import { Starlink } from "@/api/starlink/starlink-query-keys";
import { useStarlinks } from "@/api/starlink/use-starlinks";
import { Dialog } from "@/components/Dialog";
import { Earth } from "@/components/Earth";
import { Canvas } from "@react-three/fiber";
import { Suspense, useState } from "react";

export default function MapPage() {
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
      {selectedStarlink && (
        <Dialog open={selectedStarlink !== null} onClose={handleClose}>
          <h1>{selectedStarlink.spaceTrack.OBJECT_NAME}</h1>
        </Dialog>
      )}

      <div className="h-screen w-screen bg-black">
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
      </div>
    </>
  );
}
