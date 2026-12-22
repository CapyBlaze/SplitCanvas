export type Side = "left" | "right";

export interface Stroke {
    id: string;
    color: string;
    size: number;
    points: { x: number; y: number }[];
    tool: "brush" | "eraser";
    side: Side;
}

export interface ServerToClientEvents {
    "stroke:new": (stroke: Stroke) => void;
    "users:count": (count: number) => void;
    "strokes:reset": (strokes: Stroke[]) => void;
    side: (side: Side | null) => void;
}

export interface ClientToServerEvents {
    "stroke:new": (stroke: Stroke) => void;
    "stroke:undo": () => void;
}
