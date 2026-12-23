import type { FrameId, Side } from "@splitcanvas/shared";
import { useEffect } from "react";
import { canvasStyle, FRAMES, windowStyle } from "../../frames";
import { useDrawing } from "../../hooks/useDrawing";
import { MAX_ZOOM, MIN_ZOOM, useZoom, ZOOM_STEP } from "../../hooks/useZoom";
import "./Canvas.css";

interface CanvasProps {
    color: string;
    brushSize: number;
    tool: "brush" | "eraser";
    frameId: FrameId;
    onSideChange: (side: Side | null) => void;
    onPlayersChange: (players: number) => void;
}

function Canvas({ color, brushSize, tool, frameId, onSideChange, onPlayersChange }: CanvasProps) {
    const { canvasRef, handlePointerDown, handlePointerMove, handlePointerUp, side, players } =
        useDrawing({ color, brushSize, tool });
    const { viewportRef, contentRef, zoom, x, y, isPanning, zoomBy, reset, panHandlers } =
        useZoom();
    const frame = FRAMES[frameId];

    const blocked = !side || players < 2;
    const message =
        players === 0
            ? "Connecting..."
            : !side
              ? "This artwork already has its artists"
              : players < 2
                ? "Waiting for another artist \n click Invite to share the link"
                : "Your partner's side";

    useEffect(() => {
        if (players < 2) reset();
    }, [players, reset]);

    useEffect(() => {
        onSideChange(side);
    }, [side, onSideChange]);

    useEffect(() => {
        onPlayersChange(players);
    }, [players, onPlayersChange]);

    return (
        <div
            ref={viewportRef}
            className={`canvas-viewport ${isPanning ? "panning" : ""}`}
            onContextMenu={(e) => e.preventDefault()}
            {...panHandlers}
        >
            <section
                ref={contentRef}
                className="canvas-container"
                style={{ transform: `translate(${x}px, ${y}px) scale(${zoom})` }}
            >
                <div
                    className={`paper ${frame.shape}`}
                    style={windowStyle(frame)}
                    data-frame={frameId}
                >
                    <canvas
                        style={{
                            ...canvasStyle(frame),
                            cursor: blocked ? "default" : "crosshair",
                        }}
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
            </section>

            {players >= 2 && (
                <div className="zoom-controls" aria-label="Zoom controls">
                    <button
                        onClick={() => zoomBy(-ZOOM_STEP)}
                        disabled={zoom <= MIN_ZOOM}
                        aria-label="Zoom out"
                        title="Zoom out (-)"
                    >
                        -
                    </button>
                    <button
                        className="zoom-level"
                        onClick={reset}
                        aria-label="Reset zoom"
                        title="Reset zoom (0)"
                    >
                        {Math.round(zoom * 100)}%
                    </button>
                    <button
                        onClick={() => zoomBy(ZOOM_STEP)}
                        disabled={zoom >= MAX_ZOOM}
                        aria-label="Zoom in"
                        title="Zoom in (+)"
                    >
                        +
                    </button>
                </div>
            )}
        </div>
    );
}

export default Canvas;
