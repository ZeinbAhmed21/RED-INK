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
    const w = 512;
    const h = 512;
    const c = canvas(w, h);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#6b6560';
    ctx.fillRect(0, 0, w, h);
    const r = rng(21);
    // a trowelled wall: many soft patches at three sizes, so the surface has body
    for (let i = 0; i < 90; i++) {
        const x = r() * w;
        const y = r() * h;
        const rad = 26 + r() * 130;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, r() > 0.5 ? 'rgba(255,250,240,0.055)' : 'rgba(0,0,0,0.06)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
    }
    // a damp patch that dried out: soft at the edges, a little darker in the middle
    for (let i = 0; i < 9; i++) {
        const sx = w * 0.58 + (r() - 0.5) * 90;
        const sy = h * 0.32 + (r() - 0.5) * 80;
        const rad = 40 + r() * 90;
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad);
        g.addColorStop(0, 'rgba(58,42,30,0.10)');
        g.addColorStop(0.7, 'rgba(52,38,28,0.07)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
    }
    // hairline cracks: a dark line with a lit lip beside it, so it reads as depth
    for (let i = 0; i < 3; i++) {
        let x = r() * w;
        let y = r() * h;
        let ang = r() * Math.PI * 2;
        const pts: [number, number][] = [[x, y]];
        for (let s2 = 0; s2 < 26; s2++) {
            ang += (r() - 0.5) * 0.95;
            x += Math.cos(ang) * (7 + r() * 11);
            y += Math.sin(ang) * (7 + r() * 11);
            pts.push([x, y]);
        }
        const line = (off: number, style: string, wd: number) => {
            ctx.strokeStyle = style;
            ctx.lineWidth = wd;
            ctx.beginPath();
            pts.forEach(([px, py], k) => (k ? ctx.lineTo(px + off, py + off) : ctx.moveTo(px + off, py + off)));
            ctx.stroke();
        };
        line(1.1, 'rgba(255,252,244,0.07)', 1.3);
        line(0, 'rgba(24,20,17,0.26)', 1.0);
    }
    // pinholes and grit in the plaster
    for (let i = 0; i < 240; i++) {
        ctx.fillStyle = `rgba(20,17,14,${0.04 + r() * 0.15})`;
        ctx.fillRect(r() * w, r() * h, 1 + r() * 1.7, 1 + r() * 1.7);
    }
    grain(ctx, w, h, 6, 3);
    return c;
}

export function floorBoards(): HTMLCanvasElement {
    const w = 512;
    const h = 512;
    const c = canvas(w, h);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#3a3026';
    ctx.fillRect(0, 0, w, h);
    const r = rng(9);
    const rows = 6;
    const ph = h / rows;
    for (let i = 0; i < rows; i++) {
        const y = i * ph;
        const tone = 0.7 + r() * 0.55;
        ctx.fillStyle = `rgb(${Math.round(74 * tone)},${Math.round(57 * tone)},${Math.round(41 * tone)})`;
        ctx.fillRect(0, y + 1, w, ph - 2);
        // the grain: long lines, some dark, some catching the light
        for (let g = 0; g < 70; g++) {
            const gy = y + 2 + r() * (ph - 4);
            ctx.strokeStyle = `rgba(${r() > 0.62 ? '126,98,68' : '22,16,11'},${0.05 + r() * 0.19})`;
            ctx.lineWidth = 0.6 + r() * 1.5;
            ctx.beginPath();
            ctx.moveTo(-10, gy);
            ctx.bezierCurveTo(w * 0.3, gy + (r() - 0.5) * 8, w * 0.7, gy + (r() - 0.5) * 8, w + 10, gy + (r() - 0.5) * 5);
            ctx.stroke();
        }
        // a knot in some boards
        if (r() > 0.45) {
            const kx = r() * w;
            const ky = y + ph * (0.3 + r() * 0.4);
            for (let k = 5; k > 0; k--) {
                ctx.strokeStyle = `rgba(26,18,12,${0.08 + k * 0.035})`;
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.ellipse(kx, ky, 4 + k * 4.5, 2 + k * 2.2, 0, 0, Math.PI * 2);
                ctx.stroke();
            }
        }
        // the worn patch where feet go
        const wx = r() * w;
        const wg = ctx.createRadialGradient(wx, y + ph * 0.5, 4, wx, y + ph * 0.5, 95);
        wg.addColorStop(0, 'rgba(154,126,94,0.10)');
        wg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = wg;
        ctx.fillRect(0, y, w, ph);
        // the gap between boards, dark with a lit lip
        ctx.fillStyle = 'rgba(10,8,6,0.72)';
        ctx.fillRect(0, y, w, 2.2);
        ctx.fillStyle = 'rgba(162,132,98,0.12)';
        ctx.fillRect(0, y + 2.2, w, 1.2);
        // a nail at each end of the board
        for (const nx of [w * 0.06, w * 0.94]) {
            ctx.fillStyle = 'rgba(18,14,11,0.5)';
            ctx.beginPath();
            ctx.arc(nx, y + ph * 0.5, 2.2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    blotches(ctx, w, h, 30, 21, 'rgba(120,96,70,0.05)', 'rgba(0,0,0,0.16)');
    grain(ctx, w, h, 10, 7);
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

/** A newspaper: columns of type small enough to read as print and not as text. */
export function news(): HTMLCanvasElement {
    const w = 256;
    const h = 256;
    const c = canvas(w, h);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#cdc6b4';
    ctx.fillRect(0, 0, w, h);
    const r = rng(77);
    ctx.fillStyle = 'rgba(28,26,24,0.85)';
    ctx.fillRect(14, 12, 150, 7);
    ctx.fillRect(14, 23, 96, 3);
    ctx.fillRect(14, 30, w - 28, 1.4);
    const cols = 3;
    const cw = (w - 28 - (cols - 1) * 8) / cols;
    for (let k = 0; k < cols; k++) {
        const x = 14 + k * (cw + 8);
        let y = 38;
        while (y < h - 16) {
            const lw = cw * (0.55 + r() * 0.45);
            ctx.fillStyle = `rgba(30,28,26,${0.3 + r() * 0.22})`;
            ctx.fillRect(x, y, lw, 1.6);
            y += 4.2 + (r() > 0.88 ? 4 : 0);
        }
    }
    const g = ctx.createLinearGradient(0, h * 0.5 - 8, 0, h * 0.5 + 8);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, 'rgba(0,0,0,0.22)');
    g.addColorStop(1, 'rgba(255,250,235,0.10)');
    ctx.fillStyle = g;
    ctx.fillRect(0, h * 0.5 - 8, w, 16);
    grain(ctx, w, h, 9, 5);
    return c;
}

/** The shape a barred window throws: bright, with the bars cut out of it. */
export function lightPatch(): HTMLCanvasElement {
    const w = 128;
    const h = 128;
    const c = canvas(w, h);
    const ctx = c.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,242,216,0.95)');
    g.addColorStop(1, 'rgba(255,236,204,0.6)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.86)';
    for (let i = 0; i < 5; i++) {
        const x = (i + 0.5) * (w / 5);
        ctx.fillRect(x - 2.6, 0, 5.2, h);
    }
    ctx.fillRect(0, h * 0.42, w, 4);
    ctx.globalCompositeOperation = 'destination-in';
    // the shape has to die out before the edge of its own picture, or the patch shows the
    // straight line where the picture stops
    const soft = ctx.createRadialGradient(w / 2, h / 2, w * 0.14, w / 2, h / 2, w * 0.5);
    soft.addColorStop(0, 'rgba(0,0,0,1)');
    soft.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = soft;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
    return c;
}

/** The reach mark: a ring of the ink's red with a dark edge under it, so it sits on a pale
 *  desk and on a black corner alike. It means one thing in this game - this is close enough
 *  to touch - and it is the only red that is not writing. */
export function reachRing(): HTMLCanvasElement {
    const s = 128;
    const c = canvas(s, s);
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, s, s);
    const cx = s / 2;
    const cy = s / 2;
    const r = s * 0.33;
    // the shadow the ring casts on whatever it lies on: without it the red is lost on the
    // warm wood of the desk, which is the surface most things in reach are made of
    ctx.strokeStyle = 'rgba(24,10,8,0.62)';
    ctx.lineWidth = s * 0.13;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    // a soft bloom, so the mark is seen before it is read
    const bloom = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 1.5);
    bloom.addColorStop(0, 'rgba(226,44,36,0)');
    bloom.addColorStop(0.45, 'rgba(226,44,36,0.26)');
    bloom.addColorStop(1, 'rgba(226,44,36,0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = 'rgba(238,58,46,0.96)';
    ctx.lineWidth = s * 0.072;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    return c;
}
