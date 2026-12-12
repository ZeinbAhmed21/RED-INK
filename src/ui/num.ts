// One set of numerals. The prose in every case is Arabic-Indic, so a count printed from a
// JavaScript number has to be too, or the same screen carries two kinds of digit.

const AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function ar(n: number | string): string {
    return String(n).replace(/[0-9]/g, (d) => AR[Number(d)]);
}
