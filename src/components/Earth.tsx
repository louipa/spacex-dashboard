// https://github.com/amir734jj/threejs-earth-satellites/blob/master/src/components/Earth.js
import { useLayoutEffect, useMemo, useRef, useState } from "react";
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

export type ViewState = {
  position: [number, number, number];
  target: [number, number, number];
};

// IA Generated function
function latLonToCartesian(lat: number, lon: number, radius: number) {
  const phi = (90 - lat) * (Math.PI / 180); // latitude to polar (radians)
  const theta = (lon + 180) * (Math.PI / 180); // longitude to azimuth (radians)

  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);

  return new THREE.Vector3(x, y, z);
}

function Satellites({
  starlinkPositions,
  hoveredId,
  onStarlinkClick,
}: {
  starlinkPositions: { position: THREE.Vector3; id: string }[];
  hoveredId: string | null;
  onStarlinkClick: (id: string) => void;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const geometry = useMemo(() => new THREE.SphereGeometry(20, 8, 8), []);
  const material = useMemo(() => new THREE.MeshPhongMaterial({}), []);

  useLayoutEffect(() => {
    if (meshRef.current === null) return;

    starlinkPositions.forEach((s, i) => {
      const m = new THREE.Matrix4();

      const scale =
        hoveredId === s.id ? SATELLITE_HOVER_SCALE : SATELLITE_DEFAULT_SCALE;

      m.compose(
        s.position,
        new THREE.Quaternion(),
        new THREE.Vector3(scale, scale, scale),
      );

      meshRef.current!.setMatrixAt(i, m);

      const color = new THREE.Color(
        hoveredId === s.id ? SATELLITE_COLOR_HOVER : SATELLITE_COLOR,
      );

      meshRef.current!.setColorAt(i, color);
    });
    meshRef.current.instanceColor!.needsUpdate = true;
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [starlinkPositions, hoveredId]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, starlinkPositions.length]}
      onClick={(e) => {
        const id = e.instanceId;
        if (id === undefined) return;
        const starlink = starlinkPositions[id];
        if (starlink === undefined) return;
        onStarlinkClick(starlink.id);
      }}
    ></instancedMesh>
  );
}

import { BrushPainter, BrushStroke } from "./BrushPainter";

interface EarthProps {
  starlinks: Starlink[];
  isFollowing?: boolean;
  followedView?: ViewState | null;
  onViewChange?: (view: ViewState) => void;
  brushEnabled?: boolean;
  brushStrokes?: BrushStroke[];
  onBrushStroke?: (stroke: BrushStroke) => void;
  peerId?: string;
  userColor?: string;
}

export function Earth({
  starlinks,
  isFollowing = false,
  followedView = null,
  onViewChange,
  brushEnabled = false,
  brushStrokes = [],
  onBrushStroke,
  peerId = "local",
  userColor = "#00ff00",
}: EarthProps) {
  const [colorMap, normalMap, specularMap] = useLoader(TextureLoader, [
    EarthDayMap.src,
  ]);

  const [closestStarlinkId, setClosestStarlinkId] = useState<string | null>(
    null,
  );

  const starlinkPositions = useMemo(() => {
    return starlinks.map((starlink) => ({
      position: latLonToCartesian(
        starlink.latitude!,
        starlink.longitude!,
        EARTH_RADIUS + starlink.height_km!,
      ),
      id: starlink.id,
    }));
  }, [starlinks]);

  const earthRef = useRef<THREE.Mesh>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controlsRef = useRef<any>(null);

  const { pointer, camera } = useThree();

  useFrame(() => {
    if (earthRef.current === null) {
      return;
    }

    // Suivi d'un autre utilisateur : on applique sa vue locale
    if (isFollowing && followedView && controlsRef.current) {
      const [px, py, pz] = followedView.position;
      const [tx, ty, tz] = followedView.target;

      camera.position.set(px, py, pz);
      controlsRef.current.target.set(tx, ty, tz);
      controlsRef.current.update();
    } else if (!isFollowing && controlsRef.current && onViewChange) {
      // Mode normal : on publie notre vue courante pour que les autres puissent la suivre
      const position = camera.position;
      const target = controlsRef.current.target;

      onViewChange({
        position: [position.x, position.y, position.z],
        target: [target.x, target.y, target.z],
      });
    }

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(pointer, camera);

    setClosestStarlinkId(null);
    let closestDistance = Infinity;

    starlinkPositions.forEach((starlink) => {
      const distance = raycaster.ray.distanceToPoint(starlink.position);
      if (distance < closestDistance && distance < SATELLITE_MAX_DISTANCE) {
        closestDistance = distance;
        setClosestStarlinkId(starlink.id);
      }
    });
  });

  const handleStarlinkClick = (id: string) => {
    const starlink = starlinks.find((starlink) => starlink.id === id);
    if (starlink === undefined) return;
    // router.push(`/starlink/${id}`);
  };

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
          ref={controlsRef}
          enabled={!isFollowing && !brushEnabled}
          enableZoom={true}
          enablePan={true}
          minDistance={9000}
          maxDistance={20000}
          zoomSpeed={0.5}
        />
        <group>
          <Satellites
            starlinkPositions={starlinkPositions}
            hoveredId={closestStarlinkId}
            onStarlinkClick={handleStarlinkClick}
          />
        </group>
      </mesh>
      {onBrushStroke && (
        <BrushPainter
          isEnabled={brushEnabled && !isFollowing}
          onStroke={onBrushStroke}
          remoteStrokes={brushStrokes}
          peerId={peerId}
          userColor={userColor}
        />
      )}
    </group>
  );
}
