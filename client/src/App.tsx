import { useState } from "react";

import Header from "./components/header/Header";
import Toolbar from "./components/toolbar/Toolbar";
import Canvas from "./components/canvas/Canvas";
import Actions from "./components/actions/Actions";

function App() {
    const [color, setColor] = useState("#1C1814");
    const [brushSize, setBrushSize] = useState(8);
    const [tool, setTool] = useState<"brush" | "eraser">("brush");

    return (
        <main className="application">
            <Header />
            <Actions />

            <section className="workspace">
                <Toolbar
                    color={color}
                    brushSize={brushSize}
                    tool={tool}
                    onColorChange={setColor}
                    onBrushSizeChange={setBrushSize}
                    onToolChange={setTool}
                />

                <Canvas color={color} brushSize={brushSize} tool={tool} />
            </section>
        </main>
    );
}

export default App;
