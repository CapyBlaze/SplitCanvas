import { useEffect, useState } from "react";
import "./FramePicker.css";
import { FRAMES } from "../../frames";
import type { FrameId } from "@splitcanvas/shared";
import { createPortal } from "react-dom";

interface FramePickerProps {
    value: FrameId;
    disabled: boolean;
    onChange: (frame: FrameId) => void;
}

function FramePicker({ value, disabled, onChange }: FramePickerProps) {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!open) return;

        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };

        window.addEventListener("keydown", onKey);

        return () => {
            window.removeEventListener("keydown", onKey);
        };
    }, [open]);

    return (
        <>
            <button
                className="tool-button"
                onClick={() => setOpen(!open)}
                aria-label="Frame picker"
                aria-expanded={open}
                title="Frame"
            >
                ▣
            </button>

            {open &&
                !disabled &&
                createPortal(
                    <div className="frame-menu">
                        {(Object.keys(FRAMES) as FrameId[]).map((id) => (
                            <button
                                key={id}
                                className={id === value ? "active" : ""}
                                aria-pressed={id === value}
                                onClick={() => {
                                    onChange(id);
                                    setOpen(false);
                                }}
                            >
                                <img src={FRAMES[id].src} alt="" />
                                {FRAMES[id].label}
                            </button>
                        ))}
                    </div>,
                    document.body,
                )}
        </>
    );
}

export default FramePicker;
