import type { PointerEvent } from "react";
import { useCallback, useEffect, useRef } from "react";

interface Point {
    x: number;
    y: number;
}

interface DrawingOptions {
    color: string;
    brushSize: number;
    tool: "brush" | "eraser";
}

export function useDrawing({ color, brushSize, tool }: DrawingOptions) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const isDrawing = useRef(false);
    const lastPoint = useRef<Point | null>(null);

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

    const drawLine = (start: Point, end: Point) => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext("2d");
        if (!context) return;

        const current = optionsRef.current;

        context.save();
        context.beginPath();
        context.moveTo(start.x, start.y);
        context.lineTo(end.x, end.y);

        context.lineWidth = current.brushSize;
        context.lineCap = "round";
        context.lineJoin = "round";

        if (current.tool === "eraser") {
            context.globalCompositeOperation = "destination-out";
        } else {
            context.globalCompositeOperation = "source-over";
            context.strokeStyle = current.color;
        }

        context.stroke();
        context.restore();
    };

    const handlePointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
        if (event.button !== 0 && event.pointerType === "mouse") return;

        const point = getPoint(event);
        const canvas = canvasRef.current;

        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const radius = optionsRef.current.brushSize / 2;
        const maxX = rect.width / 2 - radius;

        if (point.x > maxX) return;

        event.currentTarget.setPointerCapture(event.pointerId);

        isDrawing.current = true;
        lastPoint.current = point;

        drawLine(point, {
            x: point.x + 0.1,
            y: point.y + 0.1,
        });
    };

    const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
        if (!isDrawing.current || !lastPoint.current) return;

        const canvas = canvasRef.current;

        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const radius = optionsRef.current.brushSize / 2;
        const maxX = rect.width / 2 - radius;

        const point = getPoint(event);

        const currentPoint = {
            x: Math.max(0, Math.min(point.x, maxX)),
            y: Math.max(0, Math.min(point.y, rect.height)),
        };

        drawLine(lastPoint.current, currentPoint);
        lastPoint.current = currentPoint;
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
    };
}
