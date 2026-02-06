"use client";
import { useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type BrushStroke = {
  id: string;
  peerId: string;
  points: Array<{ lat: number; lon: number }>;
  color: string;
  brushType: "solid" | "glow" | "particle";
  timestamp: number;
};

interface BrushPainterProps {
  isEnabled: boolean;
  onStroke: (stroke: BrushStroke) => void;
  remoteStrokes: BrushStroke[];
  peerId: string;
  userColor: string;
}

// Convertir lat/lon en position 3D sur la sphère
function latLonToPosition(
  lat: number,
  lon: number,
  radius: number,
): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

// Convertir position 3D en lat/lon
function positionToLatLon(
  position: THREE.Vector3,
  radius: number,
): {
  lat: number;
  lon: number;
} {
  const lat = 90 - (Math.acos(position.y / radius) * 180) / Math.PI;
  const lon =
    ((Math.atan2(position.z, -position.x) * 180) / Math.PI - 180) % 360;
  return { lat, lon };
}

export function BrushPainter({
  isEnabled,
  onStroke,
  remoteStrokes,
  peerId,
  userColor,
}: BrushPainterProps) {
  const { camera, pointer, gl } = useThree();
  const [isPainting, setIsPainting] = useState(false);
  const [currentStroke, setCurrentStroke] = useState<BrushStroke | null>(null);
  const strokesRef = useRef<Map<string, THREE.Group>>(new Map());
  const [group] = useState(() => new THREE.Group());
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());

  const EARTH_RADIUS = 6371;

  // Obtenir le point sur la Terre depuis le pointeur
  const getPointOnEarth = useCallback((): {
    lat: number;
    lon: number;
  } | null => {
    raycasterRef.current.setFromCamera(pointer, camera);
    const earthCenter = new THREE.Vector3(0, 0, 0);
    const target = new THREE.Vector3();
    const intersection = raycasterRef.current.ray.intersectSphere(
      new THREE.Sphere(earthCenter, EARTH_RADIUS),
      target,
    );

    if (intersection) {
      return positionToLatLon(target, EARTH_RADIUS);
    }
    return null;
  }, [pointer, camera]);

  // Gérer le début du dessin
  const handlePointerDown = useCallback(
    (event: MouseEvent | TouchEvent) => {
      if (!isEnabled) return;
      event.preventDefault();
      event.stopPropagation();
      setIsPainting(true);

      const point = getPointOnEarth();
      if (point) {
        const stroke: BrushStroke = {
          id: `${peerId}-${Date.now()}-${Math.random()}`,
          peerId,
          points: [point],
          color: userColor,
          brushType: "glow",
          timestamp: Date.now(),
        };
        setCurrentStroke(stroke);
      }
    },
    [isEnabled, getPointOnEarth, peerId, userColor],
  );

  // Gérer le mouvement pendant le dessin
  const handlePointerMove = useCallback(
    (event: MouseEvent | TouchEvent) => {
      if (!isEnabled || !isPainting || !currentStroke) return;
      event.preventDefault();
      event.stopPropagation();

      const point = getPointOnEarth();
      if (point) {
        setCurrentStroke((prev) =>
          prev
            ? {
                ...prev,
                points: [...prev.points, point],
              }
            : null,
        );
      }
    },
    [isEnabled, isPainting, currentStroke, getPointOnEarth],
  );

  // Gérer la fin du dessin
  const handlePointerUp = useCallback(
    (event?: MouseEvent | TouchEvent) => {
      if (!isEnabled || !isPainting) return;
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      setIsPainting(false);

      if (currentStroke && currentStroke.points.length > 1) {
        onStroke(currentStroke);
      }
      setCurrentStroke(null);
    },
    [isEnabled, isPainting, currentStroke, onStroke],
  );

  // Créer une ligne 3D épaisse à partir d'un stroke en utilisant des tubes
  const createStrokeLine = (stroke: BrushStroke): THREE.Group | null => {
    if (stroke.points.length < 2) return null;

    const points = stroke.points.map((p) =>
      latLonToPosition(p.lat, p.lon, EARTH_RADIUS + 100),
    );

    const group = new THREE.Group();
    const tubeRadius = 50; // Rayon du tube en km (plus épais)
    const tubeSegments = 8; // Nombre de segments pour la circonférence du tube

    // Créer un tube entre chaque paire de points consécutifs
    for (let i = 0; i < points.length - 1; i++) {
      const start = points[i];
      const end = points[i + 1];

      // Créer une courbe linéaire entre les deux points
      const curve = new THREE.LineCurve3(start, end);

      // Créer la géométrie du tube
      const geometry = new THREE.TubeGeometry(
        curve,
        2, // segments le long de la courbe
        tubeRadius,
        tubeSegments,
        false, // fermé ou non
      );

      // Créer le matériau avec la couleur du stroke
      const material = new THREE.MeshBasicMaterial({
        color: stroke.color,
        transparent: true,
        opacity: 0.8,
      });

      // Créer le mesh du tube
      const tube = new THREE.Mesh(geometry, material);
      group.add(tube);
    }

    return group;
  };

  // Mettre à jour les strokes affichés
  useEffect(() => {
    if (!group) return;

    // Nettoyer les anciens strokes
    strokesRef.current.forEach((strokeGroup) => {
      group.remove(strokeGroup);
      // Nettoyer toutes les géométries et matériaux des tubes dans le groupe
      strokeGroup.children.forEach((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          if (child.material instanceof THREE.Material) {
            child.material.dispose();
          }
        }
      });
    });
    strokesRef.current.clear();

    // Ajouter tous les strokes (locaux + distants)
    const allStrokes = currentStroke
      ? [...remoteStrokes, currentStroke]
      : remoteStrokes;

    allStrokes.forEach((stroke) => {
      const strokeGroup = createStrokeLine(stroke);
      if (strokeGroup) {
        group.add(strokeGroup);
        strokesRef.current.set(stroke.id, strokeGroup);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remoteStrokes, currentStroke]);

  // Gérer les événements de souris/touch avec capture pour intercepter avant OrbitControls
  useEffect(() => {
    if (!isEnabled) return;

    const canvas = gl.domElement;

    const options = { capture: true, passive: false };

    canvas.addEventListener("mousedown", handlePointerDown, options);
    canvas.addEventListener("mousemove", handlePointerMove, options);
    canvas.addEventListener("mouseup", handlePointerUp, options);
    canvas.addEventListener("touchstart", handlePointerDown, options);
    canvas.addEventListener("touchmove", handlePointerMove, options);
    canvas.addEventListener("touchend", handlePointerUp, options);

    return () => {
      canvas.removeEventListener("mousedown", handlePointerDown, options);
      canvas.removeEventListener("mousemove", handlePointerMove, options);
      canvas.removeEventListener("mouseup", handlePointerUp, options);
      canvas.removeEventListener("touchstart", handlePointerDown, options);
      canvas.removeEventListener("touchmove", handlePointerMove, options);
      canvas.removeEventListener("touchend", handlePointerUp, options);
    };
  }, [isEnabled, gl, handlePointerDown, handlePointerMove, handlePointerUp]);

  return <primitive object={group} />;
}
