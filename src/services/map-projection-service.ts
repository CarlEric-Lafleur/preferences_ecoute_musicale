import * as d3 from "d3";
import { GeoProjection, GeoPermissibleObjects } from "d3";
import { MAP_PADDING } from "@/domain/constants";

const WORLD_SPHERE: GeoPermissibleObjects = {
  type: "Sphere",
};

export const buildMapProjection = (
  canvasWidth: number,
  canvasHeight: number,
): GeoProjection => {
  return d3
    .geoNaturalEarth1()
    .fitExtent(
      [
        [MAP_PADDING, MAP_PADDING],
        [Math.max(MAP_PADDING + 1, canvasWidth - MAP_PADDING), Math.max(MAP_PADDING + 1, canvasHeight - MAP_PADDING)],
      ],
      WORLD_SPHERE,
    );
};

export const projectCoordinates = (
  canvasWidth: number,
  canvasHeight: number,
  longitude: number,
  latitude: number,
): { x: number; y: number } | null => {
  const projection = buildMapProjection(canvasWidth, canvasHeight);
  const projected = projection([longitude, latitude]);

  if (!projected) {
    return null;
  }

  return {
    x: projected[0],
    y: projected[1],
  };
};
