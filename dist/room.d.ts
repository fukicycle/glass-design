import type { Room } from "./renderer.js";
export declare const room: () => Room;
export declare function watchRoom(f: () => void): () => undefined;
