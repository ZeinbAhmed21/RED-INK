import React from '../vendor/react';

type Props = {
    wrapRef: { current: HTMLDivElement | null };
    canvasRef: { current: HTMLCanvasElement | null };
    /** the height the room is drawn at */
    height: number;
    /** this is the first walk into the case: the room comes up out of the dark */
    entering: boolean;
    /** what the room is called to a screen reader */
    label: string;
    /** the browser has no drawing to give */
    failed: boolean;
    children?: React.ReactNode;
};

/** The stage the room is drawn on, and everything that sits on top of it. */
export function RoomStage({ wrapRef, canvasRef, height, entering, label, failed, children }: Props) {
    return (
        <div className="ri-stage" ref={wrapRef} style={{ height }}>
            <canvas
                ref={canvasRef}
                className={entering ? 'ri-canvas ri-enter' : 'ri-canvas'}
                aria-label={label}
            />
            {failed ? (
                <div className="ri-fallback">
                    المتصفح ده مش شغال فيه الرسم ثلاثي الأبعاد. جرّبي متصفح تاني، أو افتحي اللينك من كروم.
                </div>
            ) : null}
            {children}
        </div>
    );
}
