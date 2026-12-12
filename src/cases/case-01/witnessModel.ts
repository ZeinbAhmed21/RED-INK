import { addBox, addSphere, emptyGeom } from '../../engine/gl';
import type { Prop } from '../../engine/room';
import type { Vec3 } from '../../engine/math';

/** An upright figure with a fixed facing. Its local front is +z. */
export function ezzatModel(at: Vec3, yaw: number): Prop[] {
    const coat = emptyGeom();
    const pants = emptyGeom();
    const shirt = emptyGeom();
    const skin = emptyGeom();
    const dark = emptyGeom();
    const face = emptyGeom();
    addBox(coat, [-.22,.78,-.115], [.22,1.41,.115], .35);
    addBox(coat, [-.285,.83,-.085], [-.20,1.37,.09], .30);
    addBox(coat, [.20,.83,-.085], [.285,1.37,.09], .30);
    addBox(shirt, [-.085,1.11,.11], [.085,1.40,.123], .24);
    addBox(pants, [-.185,.09,-.09], [-.028,.82,.085], .3);
    addBox(pants, [.028,.09,-.09], [.185,.82,.085], .3);
    addBox(dark, [-.195,.015,-.115], [-.025,.12,.15], .24);
    addBox(dark, [.025,.015,-.115], [.195,.12,.15], .24);
    addSphere(skin, [-.244,.79,.01], .052, 9);
    addSphere(skin, [.244,.79,.01], .052, 9);
    addBox(skin, [-.066,1.37,-.06], [.066,1.49,.063], .25);
    addSphere(skin, [0,1.56,0], .125, 14, 10);
    addSphere(dark, [0,1.635,-.025], .107, 14, 9);
    addSphere(skin, [0,1.555,.112], .032, 8, 6);
    addBox(face, [-.073,1.574,.099], [-.033,1.591,.125], .2);
    addBox(face, [.033,1.574,.099], [.073,1.591,.125], .2);
    addBox(face, [-.039,1.512,.113], [.039,1.529,.126], .2);
    return [
        { part: { geom: coat, tex:'fabric', tint:[.19,.40,.37] }, at, yaw },
        { part: { geom: pants, tex:'fabric', tint:[.26,.275,.31] }, at, yaw },
        { part: { geom: shirt, tex:'fabric', tint:[.79,.74,.63] }, at, yaw },
        { part: { geom: skin, tex:'plaster', tint:[.78,.55,.41] }, at, yaw },
        { part: { geom: dark, tex:'fabric', tint:[.22,.20,.18] }, at, yaw },
        { part: { geom: face, tex:'plaster', tint:[.27,.17,.12] }, at, yaw },
    ];
}
