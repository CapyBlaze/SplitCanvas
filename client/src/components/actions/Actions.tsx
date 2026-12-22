import { useEffect, useState } from "react";
import { socket } from "../../services/socket";
import { composeArtwork } from "../../services/artwork";
import "./Actions.css";

const KEY = "splitcanvas-gallery";
const load = (): string[] => {
    try {
        return JSON.parse(localStorage.getItem(KEY) ?? "[]");
    } catch {
        return [];
    }
};

export default function Actions() {
    const [gallery, setGallery] = useState<string[] | null>(null);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLocaleLowerCase() === "z") {
                e.preventDefault();
                socket.emit("stroke:undo");
            }
        };

        window.addEventListener("keydown", onKey);

        return () => {
            window.removeEventListener("keydown", onKey);
        };
    }, []);

    const download = async () => {
        const link = document.createElement("a");
        link.href = (await composeArtwork(1600)).toDataURL("image/png");
        link.download = "splitcanvas.png";
        link.click();
    };

    const keep = async () => {
        const image = (await composeArtwork(500)).toDataURL("image/webp", 0.8);
        const next = [image, ...load()].slice(0, 6);
        localStorage.setItem(KEY, JSON.stringify(next));
        setGallery(next);
    };

    return (
        <>
            <div className="actions">
                <button onClick={() => socket.emit("stroke:undo")}>Annuler</button>
                <button onClick={download}>Télécharger</button>
                <button onClick={keep}>Exposer</button>
                <button onClick={() => setGallery(load())}>Galerie</button>
            </div>

            {gallery && (
                <div className="gallery" onClick={() => setGallery(null)}>
                    {gallery.length === 0 && <p>Aucune œuvre exposée</p>}
                    {gallery.map((src, i) => (
                        <img key={i} src={src} alt={`Artwork ${i + 1}`} />
                    ))}
                </div>
            )}
        </>
    );
}
