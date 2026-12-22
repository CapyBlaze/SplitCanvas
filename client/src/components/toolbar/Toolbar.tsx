import "./Toolbar.css";

interface ToolbarProps {
    color: string;
    brushSize: number;
    tool: "brush" | "eraser";
    onColorChange: (color: string) => void;
    onBrushSizeChange: (size: number) => void;
    onToolChange: (tool: "brush" | "eraser") => void;
}

const COLORS = ["#1C1814", "#C2391F", "#D9A441", "#4A6B3A", "#2A3F8F", "#8A4B24", "#FBF7EC"];

const BRUSH_SIZES = [3, 8, 16, 30];

function Toolbar({
    color,
    brushSize,
    tool,
    onColorChange,
    onBrushSizeChange,
    onToolChange,
}: ToolbarProps) {
    return (
        <nav className="toolbar" aria-label="Outils de dessin">
            <div className="tool-group">
                <button
                    className={`tool-button ${tool === "brush" ? "active" : ""}`}
                    onClick={() => onToolChange("brush")}
                    aria-label="Pinceau"
                    title="Pinceau"
                >
                    ✎
                </button>

                <button
                    className={`tool-button ${tool === "eraser" ? "active" : ""}`}
                    onClick={() => onToolChange("eraser")}
                    aria-label="Gomme"
                    title="Gomme"
                >
                    ✂
                </button>
            </div>

            <div className="separator" />

            <div className="color-palette">
                {COLORS.map((item) => (
                    <button
                        key={item}
                        className={`color ${color === item ? "active" : ""}`}
                        style={{ backgroundColor: item }}
                        onClick={() => onColorChange(item)}
                        aria-label={`Couleur ${item}`}
                        title={item}
                    />
                ))}

                <label className="color custom-color">
                    +
                    <input
                        type="color"
                        value={color}
                        onChange={(e) => onColorChange(e.target.value)}
                        aria-label="Sélecteur de couleur personnalisée"
                    />
                </label>
            </div>

            <div className="separator" />

            <div className="brush-sizes">
                {BRUSH_SIZES.map((size) => (
                    <button
                        key={size}
                        className={`size-button ${brushSize === size ? "active" : ""}`}
                        onClick={() => onBrushSizeChange(size)}
                        aria-label={`Taille du pinceau ${size}`}
                        title={`${size}px`}
                    >
                        <span
                            style={{
                                width: `${Math.min(size, 21)}px`,
                                height: `${Math.min(size, 21)}px`,
                            }}
                        />
                    </button>
                ))}
            </div>
        </nav>
    );
}

export default Toolbar;
