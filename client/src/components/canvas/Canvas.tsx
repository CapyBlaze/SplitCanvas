import { useDrawing } from "../../hooks/useDrawing";
import "./Canvas.css";

interface CanvasProps {
    color: string;
    brushSize: number;
    tool: "brush" | "eraser";
}

function Canvas({ color, brushSize, tool }: CanvasProps) {
    const { canvasRef, handlePointerDown, handlePointerMove, handlePointerUp } = useDrawing({
        color,
        brushSize,
        tool,
    });

    return (
        <section className="canvas-container">
            <div className="paper">
                <svg className="clip-definitions">
                    <defs>
                        <clipPath id="canvasClip" clipPathUnits="objectBoundingBox">
                            <rect x="0.3042" y="0.2333" width="0.3913" height="0.5327" />
                        </clipPath>
                    </defs>
                </svg>

                <canvas
                    ref={canvasRef}
                    id="drawingCanvas"
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                />

                <div className="seam" />

                <div className="veil">Réservé à l'autre artiste</div>
            </div>

            <img className="frame" src="/frame0.png" alt="Cadre du tableau" />
        </section>
    );
}

export default Canvas;
