export interface Vertex {
  x: number;
  y: number;
}

export interface Contour {
  id: number;
  vertices: Vertex[];
  color: string;
  room_name: string | null;
  area: number;
  perimeter: number;
  label_id: number;
  holes: null;
  isLine: boolean | null;
  lineWidth: number | null;
  instanceGroupId: null;
}

export interface ImageData {
  base64: string;
  mime_type: string;
}

export interface FloorPlanData {
  contours: Contour[];
  image_data: ImageData;
  image_width: number;
  image_height: number;
  timestamp: string;
}

export interface RoomStats {
  contour: Contour;
  floorAreaM2: number;
  perimeterM: number;
  wallAreaM2: number;
  wallEdgeLengthM: number;
  doorEdgeLengthM: number;
}
