// How a case's whisper moves on as she finds things. The rule is the same in every case;
// the words are not, so they stay in the case and this only decides which one is due.

/** The whisper a case shows once she has found this many pieces. */
export function whisperFor(whispers: string[], found: number): string {
    const i = found === 0 ? 0 : found <= 2 ? 1 : found <= 5 ? 2 : found <= 8 ? 3 : found <= 11 ? 4 : 5;
    return whispers[Math.min(i, whispers.length - 1)];
}
