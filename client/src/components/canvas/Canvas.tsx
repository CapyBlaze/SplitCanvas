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

function Canvas({ color, brushSize, tool }: CanvasProps) {
    const { canvasRef, handlePointerDown, handlePointerMove, handlePointerUp, side, players } =
        useDrawing({
            color,
            brushSize,
            tool,
        });

    const { frameId, changeFrame } = useFrame();
    const frame = FRAMES[frameId];

    const blocked = !side || players < 2;
    const message =
        players === 0
            ? "Connecting..."
            : !side
              ? "This artwork already has its artists"
              : players < 2
                ? "Waiting for another artist..."
                : "Your partner's side";

    return (
        <section className="canvas-container">
            <div className={`paper ${frame.shape}`} style={windowStyle(frame)} data-frame={frameId}>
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
    );
}

export default Canvas;
