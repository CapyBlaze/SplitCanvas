export type Side = "left" | "right";
export type FrameId = "classic" | "oval" | "baroque";

export interface Artwork {
    room: string;
    name: string;
    image: string;
    updatedAt: number;
}

export interface Stroke {
    id: string;
    color: string;
    size: number;
    points: { x: number; y: number }[];
    tool: "brush" | "eraser";
    side: Side;
}

export interface AdminRoom {
    code: string;
    players: number;
    spectators: number;
    createdAt: number;
    lastActivity: number;
    strokes: Stroke[];
}

export interface AdminData {
    uptime: number;
    memory: number;
    rooms: AdminRoom[];
    gallery: Artwork[];
}

export interface ServerToClientEvents {
    "stroke:new": (stroke: Stroke) => void;
    "users:count": (count: number) => void;
    "strokes:reset": (strokes: Stroke[]) => void;
    side: (side: Side | null) => void;
    frame: (frame: FrameId) => void;
}

export interface ClientToServerEvents {
    "stroke:new": (stroke: Stroke) => void;
    "stroke:undo": () => void;
    "gallery:save": (image: string, done: (name: string | null) => void) => void;
    "gallery:list": (done: (list: Artwork[]) => void) => void;
    "frame:change": (frame: FrameId) => void;
}
