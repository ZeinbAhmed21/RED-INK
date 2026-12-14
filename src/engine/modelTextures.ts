/**
 * The painted texture that comes with a baked character. A case registers the picture it
 * needs when it builds its room, and the engine uploads it when it makes its other
 * textures. Nothing here goes to the network: a character's picture is a data URL inside
 * the bundle, like everything else the game draws.
 */
const textures = new Map<string, string>();

export function registerModelTexture(key: string, dataUrl: string) {
    textures.set(key, dataUrl);
}

export function modelTextures(): [string, string][] {
    return Array.from(textures.entries());
}
