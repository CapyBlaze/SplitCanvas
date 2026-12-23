import { useEffect, useState } from "react";
import { socket } from "../services/socket";
import type { FrameId } from "@splitcanvas/shared";

export function useFrame() {
    const [frameId, setFrameId] = useState<FrameId>("classic");

    useEffect(() => {
        socket.on("frame", setFrameId);

        return () => {
            socket.off("frame", setFrameId);
        };
    }, []);

    const changeFrame = (frame: FrameId) => socket.emit("frame:change", frame);

    return { frameId, changeFrame };
}
