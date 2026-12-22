export async function composeArtwork(width: number) {
    const frame = new Image();
    frame.src = "/frame0.png";
    await frame.decode();

    const W = frame.naturalWidth;
    const H = frame.naturalHeight;
    const scale = width / (W * 0.6);

    const out = document.createElement("canvas");
    out.width = width;
    out.height = Math.round(H * 0.9 * scale);

    const ctx = out.getContext("2d")!;
    ctx.scale(scale, scale);
    ctx.translate(-W * 0.2, -H * 0.055);

    const paper = [W * 0.309, H * 0.244, W * 0.38, H * 0.517] as const;
    ctx.fillStyle = "#efe7d3";
    ctx.fillRect(...paper);

    const drawing = document.querySelector<HTMLCanvasElement>("#drawingCanvas")!;
    ctx.drawImage(drawing, ...paper);
    ctx.drawImage(frame, 0, 0);

    return out;
}
