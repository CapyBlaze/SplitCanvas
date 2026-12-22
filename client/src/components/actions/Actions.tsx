import { useEffect, useState } from "react";
import { socket } from "../../services/socket";
import { composeArtwork } from "../../services/artwork";
import "./Actions.css";
import type { Artwork } from "@splitcanvas/shared";

export default function Actions() {
    const [gallery, setGallery] = useState<Artwork[] | null>(null);
    const [toast, setToast] = useState("");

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

    const notify = (message: string) => {
        setToast(message);
        setTimeout(() => setToast(""), 2500);
    };

    const publish = async () => {
        const image = (await composeArtwork(700)).toDataURL("image/webp", 0.8);
        socket.emit("gallery:save", image, (name) => {
            notify(name ? `Oeuvre exposée sous le nom "${name}"` : "Impossible d'exposer l'oeuvre");
        });
    };

    const download = async () => {
        const link = document.createElement("a");
        link.href = (await composeArtwork(1600)).toDataURL("image/png");
        link.download = "splitcanvas.png";
        link.click();

        await publish();
    };

    return (
        <>
            {toast && (
                <span className="toast toast-bottom" role="status">
                    {toast}
                </span>
            )}

            <div className="actions">
                <button onClick={download}>Télécharger</button>
                <button onClick={publish}>Exposer</button>
                <button onClick={() => socket.emit("gallery:list", setGallery)}>Galerie</button>
            </div>

            {gallery && (
                <div className="gallery">
                    <header>
                        <h2>Galerie ({gallery.length})</h2>
                        <button onClick={() => setGallery(null)}>Fermer</button>
                    </header>

                    {gallery.length === 0 && <p>Aucune œuvre exposée</p>}
                    {gallery.map((art) => (
                        <figure key={art.room}>
                            <img src={art.image} alt={art.name} />
                            <figcaption>
                                <strong>{art.name}</strong>
                                <small>
                                    {new Date(art.updatedAt).toLocaleDateString("fr-BE")} - Oeuvre a
                                    quatre mains
                                </small>
                            </figcaption>
                        </figure>
                    ))}
                </div>
            )}
        </>
    );
}
