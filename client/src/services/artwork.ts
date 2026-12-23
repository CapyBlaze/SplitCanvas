import type { FrameId } from "@splitcanvas/shared";
import { canvasRect, FRAMES, IMAGE } from "../frames";

export async function composeArtwork(width: number) {
    const paper = document.querySelector<HTMLDivElement>(".paper")!;
    const config = FRAMES[paper.dataset.frame as FrameId];

    const frame = new Image();
    frame.src = config.src;
    await frame.decode();

    const scale = width / (IMAGE.width * 0.6);
    const { bounds, opening, shape } = config;

    const out = document.createElement("canvas");
    out.width = Math.round(bounds.width * scale);
    out.height = Math.round(bounds.height * scale);

    const ctx = out.getContext("2d")!;
    ctx.scale(scale, scale);
    ctx.translate(-bounds.x, -bounds.y);

    ctx.save();
    ctx.beginPath();
    if (shape === "ellipse") {
        const rx = opening.width / 2;
        const ry = opening.height / 2;
        ctx.ellipse(opening.x + rx, opening.y + ry, rx, ry, 0, 0, Math.PI * 2);
    } else {
        ctx.rect(opening.x, opening.y, opening.width, opening.height);
    }
    ctx.clip();

    ctx.fillStyle = "#efe7d3";
    ctx.fillRect(opening.x, opening.y, opening.width, opening.height);

    const drawing = document.querySelector<HTMLCanvasElement>("#drawingCanvas")!;
    const area = canvasRect(config);
    ctx.drawImage(drawing, area.x, area.y, area.width, area.height);
    ctx.restore();

    ctx.drawImage(frame, 0, 0, IMAGE.width, IMAGE.height);

    return out;
}

// client/src/components/canvas/Canvas.css
// client/src/components/frame-picker/FramePicker.css
