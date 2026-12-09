/** Every texture is drawn here at load time, so the game ships no image files and needs no network. */

function rng(seed: number) {
    let s = seed >>> 0;
    return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
    };
}

function canvas(w: number, h: number) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
}

function grain(ctx: CanvasRenderingContext2D, w: number, h: number, amount: number, seed: number) {
    const r = rng(seed);
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
        const n = (r() - 0.5) * amount;
        d[i] = Math.max(0, Math.min(255, d[i] + n));
        d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
        d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
    }
    ctx.putImageData(img, 0, 0);
}

function blotches(ctx: CanvasRenderingContext2D, w: number, h: number, count: number, seed: number, light: string, dark: string) {
    const r = rng(seed);
    for (let i = 0; i < count; i++) {
        const x = r() * w;
        const y = r() * h;
        const rad = 4 + r() * 26;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, r() > 0.5 ? light : dark);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
    }
}

export function plaster(): HTMLCanvasElement {
    const w = 256;
    const h = 256;
    const c = canvas(w, h);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#5a5a5e';
    ctx.fillRect(0, 0, w, h);
    // one very low contrast gradient, so the wall is not flat paper but never noisy
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,255,255,0.05)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.0)');
    g.addColorStop(1, 'rgba(0,0,0,0.07)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // a few wide, almost invisible soft patches at a large scale
    const r = rng(21);
    for (let i = 0; i < 7; i++) {
        const x = r() * w;
        const y = r() * h;
        const rad = 70 + r() * 60;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, rad);
        grad.addColorStop(0, r() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.035)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
    }
    grain(ctx, w, h, 5, 3);
    return c;
}

export function floorBoards(): HTMLCanvasElement {
    const w = 256;
    const h = 256;
    const c = canvas(w, h);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#443a30';
    ctx.fillRect(0, 0, w, h);
    const r = rng(9);
    const rows = 4;
    for (let i = 0; i < rows; i++) {
        const y = (i * h) / rows;
        const tone = 0.78 + r() * 0.35;
        ctx.fillStyle = `rgb(${Math.round(58 * tone)},${Math.round(46 * tone)},${Math.round(35 * tone)})`;
        ctx.fillRect(0, y + 1, w, h / rows - 2);
        for (let g = 0; g < 22; g++) {
            ctx.strokeStyle = `rgba(20,16,12,${0.08 + r() * 0.16})`;
            ctx.lineWidth = 0.7 + r();
            const gy = y + r() * (h / rows);
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.bezierCurveTo(w * 0.3, gy + (r() - 0.5) * 5, w * 0.7, gy + (r() - 0.5) * 5, w, gy);
            ctx.stroke();
        }
        ctx.fillStyle = 'rgba(8,7,6,0.55)';
        ctx.fillRect(0, y, w, 1.6);
    }
    blotches(ctx, w, h, 26, 21, 'rgba(90,80,66,0.12)', 'rgba(0,0,0,0.25)');
    grain(ctx, w, h, 12, 7);
    return c;
}

export function wood(): HTMLCanvasElement {
    const w = 128;
    const h = 128;
    const c = canvas(w, h);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#5f4430';
    ctx.fillRect(0, 0, w, h);
    const r = rng(31);
    for (let i = 0; i < 60; i++) {
        const x = r() * w;
        ctx.strokeStyle = `rgba(${r() > 0.5 ? '30,20,13' : '120,86,56'},${0.08 + r() * 0.2})`;
        ctx.lineWidth = 0.6 + r() * 2.2;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(x + (r() - 0.5) * 14, h * 0.33, x + (r() - 0.5) * 14, h * 0.66, x, h);
        ctx.stroke();
    }
    grain(ctx, w, h, 14, 13);
    return c;
}

export function brass(): HTMLCanvasElement {
    const w = 128;
    const h = 128;
    const c = canvas(w, h);
    const ctx = c.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#b8975a');
    g.addColorStop(0.45, '#8a6f3c');
    g.addColorStop(1, '#5d4823');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    blotches(ctx, w, h, 22, 41, 'rgba(240,215,150,0.25)', 'rgba(40,30,12,0.3)');
    grain(ctx, w, h, 10, 17);
    return c;
}

export function fabric(): HTMLCanvasElement {
    const w = 128;
    const h = 128;
    const c = canvas(w, h);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#403d37';
    ctx.fillRect(0, 0, w, h);
    const r = rng(51);
    for (let i = 0; i < 220; i++) {
        ctx.strokeStyle = `rgba(${r() > 0.5 ? '70,66,60' : '18,17,15'},${0.1 + r() * 0.25})`;
        ctx.lineWidth = 0.8;
        const y = r() * h;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y + (r() - 0.5) * 3);
        ctx.stroke();
    }
    grain(ctx, w, h, 12, 23);
    return c;
}

export function night(): HTMLCanvasElement {
    const w = 128;
    const h = 128;
    const c = canvas(w, h);
    const ctx = c.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1b2a3a');
    g.addColorStop(0.55, '#101a26');
    g.addColorStop(1, '#080c11');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const r = rng(61);
    for (let i = 0; i < 30; i++) {
        const x = r() * w;
        const y = h * 0.55 + r() * h * 0.45;
        ctx.fillStyle = `rgba(90,120,150,${0.05 + r() * 0.12})`;
        ctx.fillRect(x, y, 2 + r() * 6, 2 + r() * 8);
    }
    grain(ctx, w, h, 8, 29);
    return c;
}

export function paper(): HTMLCanvasElement {
    const w = 128;
    const h = 96;
    const c = canvas(w, h);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#8d8271';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(60,52,40,0.55)';
    ctx.beginPath();
    ctx.arc(w * 0.36, h * 0.44, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.22, h * 0.86);
    ctx.quadraticCurveTo(w * 0.36, h * 0.56, w * 0.52, h * 0.86);
    ctx.fill();
    ctx.fillStyle = 'rgba(50,44,34,0.4)';
    ctx.beginPath();
    ctx.arc(w * 0.66, h * 0.48, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.56, h * 0.86);
    ctx.quadraticCurveTo(w * 0.66, h * 0.62, w * 0.78, h * 0.86);
    ctx.fill();
    grain(ctx, w, h, 18, 33);
    return c;
}

export function darkMetal(): HTMLCanvasElement {
    const w = 64;
    const h = 64;
    const c = canvas(w, h);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#26292c';
    ctx.fillRect(0, 0, w, h);
    blotches(ctx, w, h, 14, 71, 'rgba(120,130,140,0.18)', 'rgba(0,0,0,0.35)');
    grain(ctx, w, h, 12, 37);
    return c;
}

/** grime on old glass, with a wiped patch where a hand has been */
export function glassGrime(): HTMLCanvasElement {
    const w = 256;
    const h = 256;
    const c = canvas(w, h);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#8f8f8c';
    ctx.fillRect(0, 0, w, h);
    blotches(ctx, w, h, 70, 91, 'rgba(200,198,192,0.2)', 'rgba(70,70,68,0.35)');
    const g = ctx.createRadialGradient(w * 0.5, h * 0.52, 6, w * 0.5, h * 0.52, w * 0.3);
    g.addColorStop(0, 'rgba(226,224,218,0.95)');
    g.addColorStop(0.75, 'rgba(214,212,206,0.55)');
    g.addColorStop(1, 'rgba(200,198,192,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.52, w * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,60,58,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
        const x = 20 + i * 26;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 6, h);
        ctx.stroke();
    }
    grain(ctx, w, h, 10, 43);
    return c;
}

export function contactShadow(): HTMLCanvasElement {
    const w = 128;
    const h = 128;
    const c = canvas(w, h);
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(0,0,0,0.72)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.3)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    return c;
}

/** red ink text on transparent ground: the only red in the game */
export function inkText(text: string): HTMLCanvasElement {
    const w = 512;
    const h = 128;
    const c = canvas(w, h);
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-0.03);
    ctx.font = '600 62px "Noto Naskh Arabic", "Noto Sans Arabic", "Segoe UI", Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e42b39';
    ctx.shadowColor = 'rgba(228,43,57,0.55)';
    ctx.shadowBlur = 6;
    ctx.fillText(text, 8, 0);
    ctx.shadowBlur = 0;
    // a short horizontal dash after the name
    ctx.fillRect(-w / 2 + 54, 12, 46, 4);
    ctx.restore();
    return c;
}

