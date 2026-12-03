import { Container, Rectangle, Sprite, Texture } from "pixi.js";
import gsap from "gsap";
import { SOUND_MANAGER } from "../main";

export class HoverScaleButton extends Container {
    sprite: Sprite;
    inner: Container;
    onClick?: (event?: any) => void;

    constructor(sprite: Sprite, onClick?: (event?: any) => void, playSound: boolean = true) {
        super();
        this.sprite = sprite;
        this.onClick = onClick;

        this.eventMode = "static";
        this.cursor = "pointer";

        // Read size from layout config if it exists, or from sprite dimensions (default 90x90)
        const layoutStyle = (sprite as any).layout?.style;
        const rawW = layoutStyle?.width ?? ((sprite.width > 200 || sprite.width === 0) ? 90 : sprite.width);
        const rawH = layoutStyle?.height ?? ((sprite.height > 200 || sprite.height === 0) ? 90 : sprite.height);

        const w = typeof rawW === "number" ? rawW : parseFloat(rawW) || 90;
        const h = typeof rawH === "number" ? rawH : parseFloat(rawH) || 90;

        // Disconnect layout management from the child sprite to avoid double-scaling by @pixi/layout
        (this.sprite as any).layout = null;
        this.sprite.width = w;
        this.sprite.height = h;

        // Inner container isolates scale animations around its center
        this.inner = new Container();
        this.inner.position.set(w / 2, h / 2);

        this.sprite.anchor.set(0.5);
        this.sprite.position.set(0, 0);
        this.inner.addChild(this.sprite);
        this.addChild(this.inner);

        // Keep layout bounds stable on the button container
        (this as any).layout = { width: w, height: h };
        this.hitArea = new Rectangle(0, 0, w, h);

        // Hover animations (scale up on hover)
        this.on("pointerenter", () => {
            gsap.to(this.inner.scale, {
                x: 1.15,
                y: 1.15,
                duration: 0.18,
                ease: "back.out(2)",
                overwrite: "auto",
            });
        });

        this.on("pointerleave", () => {
            gsap.to(this.inner.scale, {
                x: 1,
                y: 1,
                duration: 0.18,
                ease: "power1.out",
                overwrite: "auto",
            });
        });

        // Click / press animation & handler
        this.on("pointerdown", () => {
            gsap.to(this.inner.scale, {
                x: 0.92,
                y: 0.92,
                duration: 0.08,
                ease: "power1.in",
                overwrite: "auto",
            });
        });

        this.on("pointerup", (event) => {
            gsap.to(this.inner.scale, {
                x: 1.15,
                y: 1.15,
                duration: 0.15,
                ease: "back.out(2)",
                overwrite: "auto",
            });
            if (playSound) {
                SOUND_MANAGER.playButtonEffect();
            }
            if (this.onClick) {
                this.onClick(event);
            }
        });

        this.on("pointerupoutside", () => {
            gsap.to(this.inner.scale, {
                x: 1,
                y: 1,
                duration: 0.18,
                ease: "power1.out",
                overwrite: "auto",
            });
        });
    }

    get texture(): Texture {
        return this.sprite.texture;
    }

    set texture(tex: Texture) {
        this.sprite.texture = tex;
    }

    setSize(w: number, h: number, in_layout_container: boolean = true) {
        (this.sprite as any).layout = null;
        this.sprite.width = w;
        this.sprite.height = h;
        this.inner.position.set(w / 2, h / 2);
        this.hitArea = new Rectangle(0, 0, w, h);
        if (in_layout_container) {
            (this as any).layout = { width: w, height: h };
        }
    }
}
