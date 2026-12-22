import type { Side, Stroke } from "@splitcanvas/shared";
import type { PointerEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { socket } from "../services/socket";

interface Point {
    x: number;
    y: number;
}

interface DrawingOptions {
    color: string;
    brushSize: number;
    tool: "brush" | "eraser";
}

const random = (n: number) => {
    const v = Math.sin(n * 12.9898) * 43758.5453;
    return v - Math.floor(v);
};

export function useDrawing({ color, brushSize, tool }: DrawingOptions) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const isDrawing = useRef(false);
    const lastPoint = useRef<Point | null>(null);
    const strokeId = useRef("");
    const [side, setSide] = useState<Side | null>(null);
    const [players, setPlayers] = useState(0);

    const optionsRef = useRef({
        color,
        brushSize,
        tool,
    });

    useEffect(() => {
        optionsRef.current = {
            color,
            brushSize,
            tool,
        };
    }, [color, brushSize, tool]);

    const resizeCanvas = useCallback(() => {
        const canvas = canvasRef.current;

        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const context = canvas.getContext("2d");

        if (!context) return;

        const copy = document.createElement("canvas");
        copy.width = canvas.width;
        copy.height = canvas.height;

        if (canvas.width && canvas.height) copy.getContext("2d")?.drawImage(canvas, 0, 0);

        const pixelRatio = window.devicePixelRatio || 1;

        canvas.width = Math.round(rect.width * pixelRatio);
        canvas.height = Math.round(rect.height * pixelRatio);

        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

        if (copy.width && copy.height) {
            context.drawImage(copy, 0, 0, rect.width, rect.height);
        }
    }, []);

    useEffect(() => {
        resizeCanvas();

        const observer = new ResizeObserver(resizeCanvas);
        const canvas = canvasRef.current;

        if (canvas) {
            observer.observe(canvas);
        }

        return () => {
            observer.disconnect();
        };
    }, [resizeCanvas]);

    const getPoint = (event: PointerEvent<HTMLCanvasElement>): Point => {
        const canvas = canvasRef.current;

        if (!canvas) return { x: 0, y: 0 };

        const rect = canvas.getBoundingClientRect();

        return {
            x: Math.max(0, Math.min(event.clientX - rect.left, rect.width)),
            y: Math.max(0, Math.min(event.clientY - rect.top, rect.height)),
        };
    };

    const drawStroke = useCallback((stroke: Stroke) => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d");
        if (!canvas || !context) return;

        const { width, height } = canvas.getBoundingClientRect();
        const [start, end] = stroke.points.map((point) => ({
            x: point.x * width,
            y: point.y * height,
        }));
        const size = stroke.size * width;

        const line = (dx: number, dy: number, lineWidth: number) => {
            context.lineWidth = lineWidth;
            context.beginPath();
            context.moveTo(start.x + dx, start.y + dy);
            context.lineTo(end.x + dx, end.y + dy);
            context.stroke();
        };

        context.save();
        context.beginPath();
        context.rect(stroke.side === "right" ? width / 2 : 0, 0, width / 2, height);
        context.clip();
        context.lineCap = "round";

        if (stroke.tool === "eraser") {
            context.globalCompositeOperation = "destination-out";
            line(0, 0, size);
        } else {
            context.strokeStyle = stroke.color;
            const radius = size / 2;

            for (let i = 0; i < Math.round(size * 2.5); i++) {
                const angle = random(i + 1) * 2 * Math.PI;
                const distance = Math.sqrt(random(i + 101)) * radius * 0.85;
                context.globalAlpha = 0.15 + random(i + 201) * 0.5;

                line(
                    Math.cos(angle) * distance,
                    Math.sin(angle) * distance,
                    Math.max(0.7, radius * (0.1 + random(i + 301) * 0.25)),
                );
            }
        }

        context.restore();
    }, []);

    useEffect(() => {
        socket.on("side", setSide);
        socket.on("stroke:new", drawStroke);
        socket.on("users:count", setPlayers);

        const redraw = (strokes: Stroke[]) => {
            const canvas = canvasRef.current;
            canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
            strokes.forEach(drawStroke);
        };

        socket.on("strokes:reset", redraw);

        socket.connect();

        return () => {
            socket.off("side", setSide);
            socket.off("stroke:new", drawStroke);
            socket.off("users:count", setPlayers);
            socket.off("strokes:reset", redraw);
        };
    }, [drawStroke]);

    const paint = (start: Point, end: Point, rect: DOMRect) => {
        if (!side) return;

        const { tool, color, brushSize } = optionsRef.current;
        const stroke: Stroke = {
            id: strokeId.current,
            tool,
            color,
            size: brushSize / rect.width,
            points: [start, end].map((p) => ({
                x: p.x / rect.width,
                y: p.y / rect.height,
            })),
            side,
        };

        drawStroke(stroke);
        socket.emit("stroke:new", stroke);
    };

    const handlePointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
        if (!side || players < 2 || (event.button !== 0 && event.pointerType === "mouse")) return;

        const rect = event.currentTarget.getBoundingClientRect();
        const point = getPoint(event);
        if (point.x > rect.width / 2 !== (side === "right")) return;

        strokeId.current = `${Date.now()}-${Math.random()}`;
        event.currentTarget.setPointerCapture(event.pointerId);
        isDrawing.current = true;
        lastPoint.current = point;

        paint(
            point,
            {
                x: point.x + 0.1,
                y: point.y + 0.1,
            },
            rect,
        );
    };

    const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
        if (!isDrawing.current || !lastPoint.current) return;

        const rect = event.currentTarget.getBoundingClientRect();
        const point = getPoint(event);
        paint(lastPoint.current, point, rect);
        lastPoint.current = point;
    };

    const handlePointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
        isDrawing.current = false;
        lastPoint.current = null;

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
    };

    return {
        canvasRef,
        handlePointerDown,
        handlePointerMove,
        handlePointerUp,
        side,
        players,
    };
}
