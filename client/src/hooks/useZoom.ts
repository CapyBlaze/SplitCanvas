import type { PointerEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
export const ZOOM_STEP = 0.25;

const START = { zoom: 1, x: 0, y: 0 };

type View = typeof START;

export function useZoom() {
    const viewportRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLElement>(null);
    const pointers = useRef(new Map<number, { x: number; y: number }>());
    const [view, setView] = useState(START);
    const [isPanning, setIsPanning] = useState(false);

    const clamp = useCallback(({ zoom, x, y }: View): View => {
        const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
        const maxX = ((contentRef.current?.offsetWidth ?? 0) * (next - 1)) / 4;
        const maxY = ((contentRef.current?.offsetHeight ?? 0) * (next - 1)) / 2;

        return {
            zoom: next,
            x: Math.max(-maxX, Math.min(maxX, x)),
            y: Math.max(-maxY, Math.min(maxY, y)),
        };
    }, []);

    const zoomBy = useCallback(
        (delta: number) => setView((v) => clamp({ ...v, zoom: v.zoom + delta })),
        [clamp],
    );

    const reset = useCallback(() => setView(START), []);

    useEffect(() => {
        const viewport = viewportRef.current;
        if (!viewport) return;

        const onWheel = (e: WheelEvent) => {
            if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
                zoomBy(e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP);
            } else {
                setView((v) => clamp({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
            }
        };

        viewport.addEventListener("wheel", onWheel, { passive: false });
        return () => viewport.removeEventListener("wheel", onWheel);
    }, [zoomBy, clamp]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.ctrlKey || e.metaKey || e.altKey) return;

            if (e.key === "+" || e.key === "=") zoomBy(ZOOM_STEP);
            else if (e.key === "-") zoomBy(-ZOOM_STEP);
            else if (e.key === "0") reset();
        };

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [zoomBy, reset]);

    const onPointerDown = (e: PointerEvent) => {
        const drag = e.pointerType === "mouse" && (e.button === 1 || e.button === 2);
        if (e.pointerType !== "touch" && !drag) return;

        if (drag) {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            setIsPanning(true);
        }

        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    };

    const onPointerMove = (e: PointerEvent) => {
        const previous = pointers.current.get(e.pointerId);
        if (!previous) return;

        const before = [...pointers.current.values()];
        const point = { x: e.clientX, y: e.clientY };
        pointers.current.set(e.pointerId, point);
        const after = [...pointers.current.values()];

        if (e.pointerType === "mouse") {
            setView((v) =>
                clamp({ ...v, x: v.x + point.x - previous.x, y: v.y + point.y - previous.y }),
            );
        } else if (after.length === 2) {
            const distance = ([a, b]: typeof after) => Math.hypot(a.x - b.x, a.y - b.y);
            const ratio = distance(after) / (distance(before) || 1);

            setView((v) =>
                clamp({
                    zoom: v.zoom * ratio,
                    x: v.x + (point.x - previous.x) / 2,
                    y: v.y + (point.y - previous.y) / 2,
                }),
            );
        }
    };

    const onPointerUp = (e: PointerEvent) => {
        pointers.current.delete(e.pointerId);
        setIsPanning(false);
    };

    return {
        viewportRef,
        contentRef,
        ...view,
        isPanning,
        zoomBy,
        reset,
        panHandlers: {
            onPointerDown,
            onPointerMove,
            onPointerUp,
            onPointerCancel: onPointerUp,
        },
    };
}
