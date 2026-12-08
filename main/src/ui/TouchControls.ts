import { Container, Graphics, Text } from "pixi.js";
import gsap from "gsap";

export interface TouchControlCallbacks {
    onLeft: () => void;
    onRight: () => void;
    onDown: () => void;
    onRotate: () => void;
    onHardDrop: () => void;
}

const FONT = "Comic Sans MS, Chalkboard SE, Arial, sans-serif";

/**
 * Hand-drawn paper-style on-screen touch controls for portrait/mobile play.
 * Designed in 540px wide virtual portrait space (height ~140px).
 */
export class TouchControls extends Container {
    private activeTimers: Set<number> = new Set();

    constructor(callbacks: TouchControlCallbacks) {
        super();

        // Left cluster: ◀  ▼  ▶
        const leftBtn = this.createKeyButton("◀", 0x9ec5f8, 84, 72, callbacks.onLeft, true);
        leftBtn.position.set(58, 72);

        const downBtn = this.createKeyButton("▼", 0xf7d859, 84, 72, callbacks.onDown, true);
        downBtn.position.set(152, 72);

        const rightBtn = this.createKeyButton("▶", 0x9ec5f8, 84, 72, callbacks.onRight, true);
        rightBtn.position.set(246, 72);

        // Right cluster: ↻ (Rotate)  &  ⤓ (Hard Drop)
        const rotateBtn = this.createKeyButton("↻", 0xa8e09a, 88, 72, callbacks.onRotate, false);
        rotateBtn.position.set(378, 72);

        const dropBtn = this.createKeyButton("⤓", 0xf4a3a3, 88, 72, callbacks.onHardDrop, false);
        dropBtn.position.set(478, 72);

        this.addChild(leftBtn, downBtn, rightBtn, rotateBtn, dropBtn);
    }

    private createKeyButton(
        symbol: string,
        fillColor: number,
        w: number,
        h: number,
        action: () => void,
        repeatable: boolean
    ): Container {
        const btn = new Container();
        btn.eventMode = "static";
        btn.cursor = "pointer";

        // Soft paper shadow
        const shadow = new Graphics()
            .roundRect(-w / 2 + 2, -h / 2 + 4, w, h, 16)
            .fill({ color: 0x000000, alpha: 0.14 });

        // Hand-drawn pastel paper keycap
        const bg = new Graphics()
            .roundRect(-w / 2, -h / 2, w, h, 16)
            .fill({ color: fillColor })
            .stroke({ color: 0x1c1c1c, width: 3 });

        const label = new Text({
            text: symbol,
            style: {
                fontFamily: FONT,
                fontSize: 32,
                fontWeight: "bold",
                fill: "#1c1c1c",
            },
        });
        label.anchor.set(0.5);

        btn.addChild(shadow, bg, label);

        let delayTimeout: number | null = null;
        let repeatInterval: number | null = null;

        const stopRepeat = () => {
            if (delayTimeout !== null) {
                window.clearTimeout(delayTimeout);
                this.activeTimers.delete(delayTimeout);
                delayTimeout = null;
            }
            if (repeatInterval !== null) {
                window.clearInterval(repeatInterval);
                this.activeTimers.delete(repeatInterval);
                repeatInterval = null;
            }
            gsap.to(btn.scale, { x: 1, y: 1, duration: 0.12, ease: "power2.out", overwrite: "auto" });
        };

        btn.on("pointerdown", () => {
            gsap.to(btn.scale, { x: 0.9, y: 0.9, duration: 0.06, ease: "power1.in", overwrite: "auto" });
            action();

            if (repeatable) {
                delayTimeout = window.setTimeout(() => {
                    repeatInterval = window.setInterval(action, 75);
                    this.activeTimers.add(repeatInterval);
                }, 190);
                this.activeTimers.add(delayTimeout);
            }
        });

        btn.on("pointerup", stopRepeat);
        btn.on("pointerupoutside", stopRepeat);
        btn.on("pointercancel", stopRepeat);

        return btn;
    }

    public destroy(options?: any) {
        for (const id of this.activeTimers) {
            window.clearTimeout(id);
            window.clearInterval(id);
        }
        this.activeTimers.clear();
        super.destroy(options);
    }
}
