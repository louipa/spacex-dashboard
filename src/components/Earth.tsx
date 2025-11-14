// https://github.com/amir734jj/threejs-earth-satellites/blob/master/src/components/Earth.js
import { useRef, useState } from "react";
import { useLoader, useFrame, useThree } from "@react-three/fiber";
import { TextureLoader } from "three";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

import EarthDayMap from "@/assets/earth-texture.jpg";
import { Starlink } from "@/api/starlink/starlink-query-keys";

// Earth radius in km
const EARTH_RADIUS = 6371;
const EARTH_TEXTURE = 64;

const SATELLITE_HOVER_SCALE = 5;
const SATELLITE_DEFAULT_SCALE = 1;

const SATELLITE_MAX_DISTANCE = 200; // max distance between satellite and mouse for hover effect
const SATELLITE_COLOR = "cyan";
const SATELLITE_COLOR_HOVER = "red";

// IA Generated function
function latLonToCartesian(lat: number, lon: number, radius: number) {
  const phi = (90 - lat) * (Math.PI / 180); // latitude to polar (radians)
  const theta = (lon + 180) * (Math.PI / 180); // longitude to azimuth (radians)

  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);

  return new THREE.Vector3(x, y, z);
}

function Satellite({
  starlink,
  hovered = false,
  onClick,
}: {
  starlink: Starlink;
  hovered?: boolean;
  onClick: () => void;
}) {
  const position = latLonToCartesian(
    starlink.latitude!,
    starlink.longitude!,
    EARTH_RADIUS + starlink.height_km!
  );
  return (
    <mesh
      position={position}
      scale={hovered ? SATELLITE_HOVER_SCALE : SATELLITE_DEFAULT_SCALE}
      onClick={onClick}
    >
      <sphereGeometry args={[20, 8, 8]} />
      <meshPhongMaterial
        color={hovered ? SATELLITE_COLOR_HOVER : SATELLITE_COLOR}
      />
    </mesh>
  );
}

export function Earth({
  starlinks,
  onStarlinkClick,
}: {
  starlinks: Starlink[];
  onStarlinkClick: (starlink: Starlink) => void;
}) {
  const [colorMap, normalMap, specularMap] = useLoader(TextureLoader, [
    EarthDayMap.src,
  ]);

  const [closestSatellite, setClosestSatellite] = useState<Starlink | null>(
    null
  );

  const earthRef = useRef<THREE.Mesh>(null);

  const { pointer, camera } = useThree();

  useFrame(() => {
    if (earthRef.current === null) {
      return;
    }

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(pointer, camera);

    setClosestSatellite(null);
    let closestDistance = Infinity;

    starlinks.forEach((starlink) => {
      const position = latLonToCartesian(
        starlink.latitude,
        starlink.longitude,
        EARTH_RADIUS + starlink.height_km
      );
      const distance = raycaster.ray.distanceToPoint(position);
      if (distance < closestDistance && distance < SATELLITE_MAX_DISTANCE) {
        closestDistance = distance;
        setClosestSatellite(starlink);
      }
    });
  });

  return (
    <group>
      <ambientLight intensity={6} />

      <mesh ref={earthRef} position={[0, 0, 0]}>
        <sphereGeometry args={[EARTH_RADIUS, EARTH_TEXTURE, EARTH_TEXTURE]} />
        <meshPhongMaterial specularMap={specularMap} />
        <meshStandardMaterial
          map={colorMap}
          normalMap={normalMap}
          metalness={0.4}
          roughness={0.7}
        />
        <OrbitControls
          enableZoom={true}
          enablePan={true}
          minDistance={9000}
          maxDistance={20000}
          zoomSpeed={0.5}
        />
        <group>
          {starlinks.map((starlink) => {
            return (
              <Satellite
                key={starlink.id}
                starlink={starlink}
                hovered={closestSatellite?.id === starlink.id}
                onClick={() => onStarlinkClick(starlink)}
              />
            );
          })}
        </group>
      </mesh>
    </group>
  );
}
