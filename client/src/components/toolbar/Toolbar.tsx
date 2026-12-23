import type { FrameId } from "@splitcanvas/shared";
import "./Toolbar.css";
import FramePicker from "../frame-picker/FramePicker";

interface ToolbarProps {
    color: string;
    brushSize: number;
    tool: "brush" | "eraser";
    hidden?: boolean;
    frameId: FrameId;
    onColorChange: (color: string) => void;
    onBrushSizeChange: (size: number) => void;
    onToolChange: (tool: "brush" | "eraser") => void;
    onFrameChange: (frame: FrameId) => void;
}

export const COLORS = ["#1C1814", "#C2391F", "#D9A441", "#4A6B3A", "#2A3F8F"];
export const BRUSH_SIZES = [3, 8, 16, 30];

function Toolbar({
    color,
    brushSize,
    tool,
    hidden = false,
    frameId,
    onColorChange,
    onBrushSizeChange,
    onToolChange,
    onFrameChange,
}: ToolbarProps) {
    return (
        <nav
            className={`toolbar ${hidden ? "hidden" : ""}`}
            aria-label="Drawing tools"
            aria-hidden={hidden}
        >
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

                <FramePicker value={frameId} disabled={hidden} onChange={onFrameChange} />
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
