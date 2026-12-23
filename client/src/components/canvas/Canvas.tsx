import { useRef, useState, type PointerEvent, type WheelEvent } from "react";
import { canvasStyle, FRAMES, windowStyle } from "../../frames";
import { useDrawing } from "../../hooks/useDrawing";
import { useFrame } from "../../hooks/useFrame";
import FramePicker from "../frame-picker/FramePicker";
import "./Canvas.css";

interface CanvasProps {
    color: string;
    brushSize: number;
    tool: "brush" | "eraser";
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.25;

function Canvas({ color, brushSize, tool }: CanvasProps) {
    const { canvasRef, handlePointerDown, handlePointerMove, handlePointerUp, side, players } =
        useDrawing({
            color,
            brushSize,
            tool,
        });

    const { frameId, changeFrame } = useFrame();
    const frame = FRAMES[frameId];

    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const panStart = useRef({ x: 0, y: 0 });

    const blocked = !side || players < 2;
    const message =
        players === 0
            ? "Connecting..."
            : !side
              ? "This artwork already has its artists"
              : players < 2
                ? "Waiting for another artist..."
                : "Your partner's side";

    const updateZoom = (nextZoom: Number) => {
        const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(nextZoom.toFixed(2))));
        setZoom(clamped);
        if (clamped === 1) {
            setPan({ x: 0, y: 0 });
        }
    };

    const resetView = () => {
        setZoom(1);
        setPan({ x: 0, y: 0 });
    };

    const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
        if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const delta = e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
            updateZoom(zoom + delta);
        }
    };

    const handleViewportPointerDown = (e: PointerEvent<HTMLDivElement>) => {
        if (zoom > 1 && (e.button === 1 || e.button === 2)) {
            e.preventDefault();
            setIsPanning(true);
            panStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
            e.currentTarget.setPointerCapture(e.pointerId);
        }
    };

    const handleViewportPointerMove = (e: PointerEvent<HTMLDivElement>) => {
        if (!isPanning) return;

        setPan({
            x: e.clientX - panStart.current.x,
            y: e.clientY - panStart.current.y,
        });
    };

    const handleViewportPointerUp = (e: PointerEvent<HTMLDivElement>) => {
        if (isPanning) {
            setIsPanning(false);
            e.currentTarget.releasePointerCapture(e.pointerId);
        }
    };

    return (
        <div
            className={`canvas-viewport ${isPanning ? "panning" : ""}`}
            onWheel={handleWheel}
            onPointerDown={handleViewportPointerDown}
            onPointerMove={handleViewportPointerMove}
            onPointerUp={handleViewportPointerUp}
            onPointerCancel={handleViewportPointerUp}
            onContextMenu={(e) => {
                if (zoom > 1) e.preventDefault();
            }}
        >
            <section
                className="canvas-container"
                style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                }}
            >
                <div
                    className={`paper ${frame.shape}`}
                    style={windowStyle(frame)}
                    data-frame={frameId}
                >
                    <canvas
                        style={canvasStyle(frame)}
                        ref={canvasRef}
                        id="drawingCanvas"
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        onPointerCancel={handlePointerUp}
                    />

                    <div className="shade" />
                    {!blocked && <div className="seam" />}

                    <div
                        className={`veil ${blocked ? "full" : side === "right" ? "left" : ""} ${players < 2 ? "center" : ""}`}
                    >
                        {message}
                    </div>
                </div>

                <img className="frame" src={frame.src} alt="Picture frame" />

                <FramePicker value={frameId} disabled={!side} onChange={changeFrame} />
            </section>

            <div className="zoom-controls" aria-label="Zoom controls">
                <button
                    onClick={() => updateZoom(zoom - ZOOM_STEP)}
                    disabled={zoom <= MIN_ZOOM}
                    aria-label="Zoom out"
                    title="Zoom out"
                >
                    -
                </button>
                <button
                    className="zoom-level"
                    onClick={resetView}
                    aria-label="Reset zoom"
                    title="Reset zoom (100%)"
                >
                    {Math.round(zoom * 100)}%
                </button>
                <button
                    onClick={() => updateZoom(zoom + ZOOM_STEP)}
                    disabled={zoom >= MAX_ZOOM}
                    aria-label="Zoom in"
                    title="Zoom in"
                >
                    +
                </button>
            </div>
        </div>
    );
}

export default Canvas;
