import * as THREE from "three";

// Closed loop track waypoints - figure-8 style with curves
// X, Z = horizontal position, Y = height (elevation changes)
export const TRACK_WAYPOINTS: THREE.Vector3[] = [
  new THREE.Vector3(0, 0, 0), // Start / Finish line
  new THREE.Vector3(8, 0.3, -10),
  new THREE.Vector3(18, 0.6, -18),
  new THREE.Vector3(28, 0.5, -22),
  new THREE.Vector3(38, 0.2, -20),
  new THREE.Vector3(44, -0.2, -12),
  new THREE.Vector3(46, -0.5, 0), // Far right
  new THREE.Vector3(44, -0.3, 12),
  new THREE.Vector3(38, 0, 20),
  new THREE.Vector3(28, 0.4, 24),
  new THREE.Vector3(18, 0.8, 20), // Hill peak
  new THREE.Vector3(8, 0.5, 12),
  new THREE.Vector3(0, 0.2, 6), // Middle crossing
  new THREE.Vector3(-8, -0.2, -2),
  new THREE.Vector3(-18, -0.5, -8),
  new THREE.Vector3(-28, -0.3, -16),
  new THREE.Vector3(-38, 0, -22),
  new THREE.Vector3(-46, 0.3, -14),
  new THREE.Vector3(-48, 0.6, -2), // Far left peak
  new THREE.Vector3(-46, 0.4, 10),
  new THREE.Vector3(-38, 0.2, 18),
  new THREE.Vector3(-28, 0, 22),
  new THREE.Vector3(-18, -0.2, 18),
  new THREE.Vector3(-8, -0.1, 8),
].map((v) => v.clone());

export const TRACK_WIDTH = 8;
export const FINISH_LINE_INDEX = 0; // waypoint index for finish line

// Generate smooth catmull-rom spline through waypoints
export function buildTrackSpline(): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3(TRACK_WAYPOINTS, true, "catmullrom", 0.5);
}

// Palm tree positions (scattered around track)
export const PALM_TREE_POSITIONS: Array<{
  x: number;
  z: number;
  scale: number;
  rot: number;
}> = [
  { x: 52, z: 0, scale: 1.2, rot: 0.3 },
  { x: 50, z: 15, scale: 1.0, rot: 1.1 },
  { x: 45, z: -28, scale: 1.4, rot: 0.7 },
  { x: 30, z: 32, scale: 1.1, rot: 2.1 },
  { x: 22, z: -30, scale: 1.3, rot: 1.5 },
  { x: -52, z: -2, scale: 1.5, rot: 0.9 },
  { x: -54, z: 14, scale: 1.0, rot: 2.5 },
  { x: -52, z: -18, scale: 1.2, rot: 0.2 },
  { x: -32, z: -28, scale: 1.1, rot: 1.8 },
  { x: -30, z: 28, scale: 1.3, rot: 3.0 },
  { x: 0, z: -32, scale: 1.0, rot: 0.5 },
  { x: 0, z: 30, scale: 1.4, rot: 1.3 },
  { x: 14, z: -26, scale: 1.1, rot: 2.8 },
  { x: -14, z: 26, scale: 1.2, rot: 0.8 },
  { x: 35, z: -5, scale: 1.3, rot: 1.6 },
  { x: -35, z: 5, scale: 1.0, rot: 2.2 },
];
