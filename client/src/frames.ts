import type { FrameId } from "@splitcanvas/shared";
import type { CSSProperties } from "react";

interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}

interface Frame {
    label: string;
    src: string;
    shape: "rect" | "ellipse";
    opening: Rect;
    bounds: Rect;
}

export const IMAGE = {
    width: 2880,
    height: 1620,
};
export const CANVAS = {
    width: 600,
    height: 459,
    scale: 2,
};

export const FRAMES: Record<FrameId, Frame> = {
    classic: {
        label: "Classic",
        src: "/frame0.png",
        shape: "rect",
        opening: { x: 890, y: 395, width: 1094, height: 838 },
        bounds: { x: 582, y: 81, width: 1720, height: 1467 },
    },
    oval: {
        label: "Oval",
        src: "/frame1.png",
        shape: "ellipse",
        opening: { x: 1028, y: 267, width: 826, height: 1090 },
        bounds: { x: 794, y: 40, width: 1286, height: 1536 },
    },
    baroque: {
        label: "Baroque",
        src: "/frame2.png",
        shape: "ellipse",
        opening: { x: 1064, y: 346, width: 745, height: 926 },
        bounds: { x: 862, y: 50, width: 1156, height: 1530 },
    },
};

export function canvasRect({ opening }: Frame): Rect {
    const ratio = CANVAS.width / CANVAS.height;
    const width = Math.max(opening.width, opening.height * ratio);
    const height = width / ratio;

    return {
        x: opening.x + (opening.width - width) / 2,
        y: opening.y + (opening.height - height) / 2,
        width,
        height,
    };
}

const percent = (value: number, total: number) => `${(value / total) * 100}%`;

const place = (rect: Rect, parent: Rect): CSSProperties => ({
    left: percent(rect.x - parent.x, parent.width),
    top: percent(rect.y - parent.y, parent.height),
    width: percent(rect.width, parent.width),
    height: percent(rect.height, parent.height),
});

export const windowStyle = ({ opening }: Frame) => place(opening, { x: 0, y: 0, ...IMAGE });
export const canvasStyle = (frame: Frame) => place(canvasRect(frame), frame.opening);
