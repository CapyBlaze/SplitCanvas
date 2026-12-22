import { useDrawing } from "../../hooks/useDrawing";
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

    const blocked = !side || players < 2;
    const message =
        players === 0
            ? "Connexion..."
            : !side
              ? "Cette oeuvre a déja ses artistes..."
              : players < 2
                ? "En attente d'un autre artiste..."
                : "Réservé à l'autre artiste";

    return (
        <section className="canvas-container">
            <div className="paper">
                <canvas
                    ref={canvasRef}
                    id="drawingCanvas"
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                />

                {!blocked && <div className="seam" />}
                <div
                    className={`veil ${blocked ? "full" : side === "right" ? "left" : ""} ${players < 2 ? "center" : ""}`}
                >
                    {message}
                </div>
            </div>

            <img className="frame" src="/frame0.png" alt="Cadre du tableau" />
        </section>
    );
}

export default Canvas;
