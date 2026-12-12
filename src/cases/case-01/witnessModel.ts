import { buildFigure } from '../../engine/figure';
import type { FigureLook } from '../../engine/figure';
import type { Prop } from '../../engine/room';
import type { Vec3 } from '../../engine/math';

/** Ezzat, the neighbour across the landing: a man in his fifties who runs the electrical
 *  shop downstairs. Short hair, a day of stubble, a work coat over a shirt. */
const ezzat: FigureLook = {
    skin: [1.58, 1.12, 0.84],
    hair: [0.33, 0.29, 0.26],
    coat: [0.45, 0.85, 0.78],
    shirt: [1.3, 1.2, 0.98],
    trousers: [0.5, 0.52, 0.6],
    shoes: [0.32, 0.22, 0.16],
    hairStyle: 'short',
    beard: false,
};

/** An upright figure with a fixed facing. Its local front is +z. */
export function ezzatModel(at: Vec3, yaw: number): Prop[] {
    return buildFigure(ezzat, at, yaw, 'stand');
}
