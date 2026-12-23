import { useEffect, useState } from "react";

import Header from "./components/header/Header";
import Toolbar, { BRUSH_SIZES, COLORS } from "./components/toolbar/Toolbar";
import Canvas from "./components/canvas/Canvas";
import Actions from "./components/actions/Actions";
import { useFrame } from "./hooks/useFrame";

function App() {
    const [color, setColor] = useState("#1C1814");
    const [brushSize, setBrushSize] = useState(8);
    const [tool, setTool] = useState<"brush" | "eraser">("brush");
    const [side, setSide] = useState<"left" | "right" | null>(null);
    const [players, setPlayers] = useState(0);

    const { frameId, changeFrame } = useFrame();

    const isWaiting = players < 2;
    const hideTools = !side || isWaiting;

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            if (e.target instanceof HTMLInputElement && e.target.type !== "color") return;

            const key = e.key.toLowerCase();
            if (key === "b") setTool("brush");
            if (key === "e") setTool("eraser");

            if (key === "c") {
                e.preventDefault();
                document.querySelector<HTMLInputElement>(".custom-color input")?.click();
            }

            const digit = /^(?:Digit|Numpad)([1-7])$/.exec(e.code);
            const picked = digit && COLORS[Number(digit[1]) - 1];
            if (picked) {
                setColor(picked);
                setTool("brush");
            }

            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();

                const step = e.key === "ArrowUp" ? -1 : 1;

                setBrushSize((size) => {
                    const i = BRUSH_SIZES.indexOf(size) + step;
                    return BRUSH_SIZES[Math.max(0, Math.min(BRUSH_SIZES.length - 1, i))];
                });
            }
        };

        window.addEventListener("keydown", onKey);

        return () => {
            window.removeEventListener("keydown", onKey);
        };
    });

    return (
        <main className="application">
            <Header />
            <Actions canDownload={!isWaiting} canExhibit={!hideTools} />

            <section className="workspace">
                <Toolbar
                    color={color}
                    brushSize={brushSize}
                    tool={tool}
                    hidden={hideTools}
                    onColorChange={setColor}
                    onBrushSizeChange={setBrushSize}
                    onToolChange={setTool}
                    frameId={frameId}
                    onFrameChange={changeFrame}
                />

                <Canvas
                    color={color}
                    brushSize={brushSize}
                    tool={tool}
                    onSideChange={setSide}
                    onPlayersChange={setPlayers}
                    frameId={frameId}
                />
            </section>
        </main>
    );
}

export default App;
