import "./Toolbar.css";

interface ToolbarProps {
    color: string;
    brushSize: number;
    tool: "brush" | "eraser";
    onColorChange: (color: string) => void;
    onBrushSizeChange: (size: number) => void;
    onToolChange: (tool: "brush" | "eraser") => void;
}

export const COLORS = ["#1C1814", "#C2391F", "#D9A441", "#4A6B3A", "#2A3F8F", "#8A4B24", "#FBF7EC"];
export const BRUSH_SIZES = [3, 8, 16, 30];

function Toolbar({
    color,
    brushSize,
    tool,
    onColorChange,
    onBrushSizeChange,
    onToolChange,
}: ToolbarProps) {
    return (
        <nav className="toolbar" aria-label="Drawing tools">
            <div className="tool-group">
                <button
                    className={`tool-button ${tool === "brush" ? "active" : ""}`}
                    onClick={() => onToolChange("brush")}
                    aria-label="Brush"
                    title="Brush (B)"
                >
                    ✎
                </button>

                <button
                    className={`tool-button ${tool === "eraser" ? "active" : ""}`}
                    onClick={() => onToolChange("eraser")}
                    aria-label="Eraser"
                    title="Eraser (E)"
                >
                    ✂
                </button>
            </div>

            <div className="separator" />

            <div className="color-palette">
                {COLORS.map((item, i) => (
                    <button
                        key={item}
                        className={`color ${color === item ? "active" : ""}`}
                        style={{ backgroundColor: item }}
                        onClick={() => onColorChange(item)}
                        aria-label={`Color ${item}`}
                        title={`${item} (${i + 1})`}
                    />
                ))}

                <label className="color custom-color">
                    +
                    <input
                        type="color"
                        value={color}
                        onChange={(e) => onColorChange(e.target.value)}
                        aria-label="Custom color picker"
                        title="Custom color (C)"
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
                        aria-label={`Brush size ${size}`}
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
