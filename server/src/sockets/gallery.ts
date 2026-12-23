import { Artwork } from "@splitcanvas/shared";
import { readFileSync, write, writeFileSync } from "node:fs";

const FILE = "gallery.json";
const gallery = new Map<string, Artwork>();

try {
    const saved: Artwork[] = JSON.parse(readFileSync(FILE, "utf-8"));
    saved.forEach((art) => gallery.set(art.room, art));
} catch {
    // ignore
}

const pick = (words: string[]) => words[Math.floor(Math.random() * words.length)];
const randomName = () =>
    `${pick(["The Dream", "The Secret", "The Dance", "The Journey", "The Night"])} ${pick([
        "of the Heron",
        "of Two Moons",
        "of Velvet",
        "of the Fox",
        "of the Tides",
    ])}`;

export const listArtworks = () => [...gallery.values()].sort((a, b) => b.updatedAt - a.updatedAt);

export function saveArtwork(room: string, image: unknown) {
    if (typeof image !== "string" || !image.startsWith("data:image/") || image.length > 500_000)
        return null;

    const name = gallery.get(room)?.name ?? randomName();
    gallery.set(room, { room, name, image, updatedAt: Date.now() });
    writeFileSync(FILE, JSON.stringify(listArtworks()));

    return name;
}

export function deleteArtwork(room: string) {
    if (gallery.delete(room)) writeFileSync(FILE, JSON.stringify(listArtworks()));
}

export const publicArtworks = () => listArtworks().map((art, i) => ({ ...art, room: String(i) }));
