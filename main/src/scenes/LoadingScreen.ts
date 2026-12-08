import { Container, Graphics, Text } from "pixi.js";
import gsap from "gsap";
import { DESIGN_HEIGHT, DESIGN_WIDTH, fitToScreen, isPortraitScreen } from "../utils/Responsive";

const FONT = "Comic Sans MS, Chalkboard SE, Arial, sans-serif";

export class LoadingScreen extends Container {
    private bg: Graphics;
    private content: Container;
    private barFill: Graphics;
    private percentText: Text;
    private barWidth = 320;
    private barHeight = 26;
    private barPad = 4;
    private currentProgress = { value: 0 };
    private _resizeListener?: () => void;

    constructor() {
        super();

        const centerX = DESIGN_WIDTH / 2;
        const centerY = DESIGN_HEIGHT / 2;

        // Clean warm paper background
        this.bg = new Graphics();
        this.addChild(this.bg);

        this.content = new Container();
        this.addChild(this.content);

        // Hand-drawn progress bar track + animated fill (centered)
        const barContainer = new Container();
        barContainer.position.set(centerX - this.barWidth / 2, centerY - this.barHeight / 2);

        const track = new Graphics()
            .roundRect(0, 0, this.barWidth, this.barHeight, 10)
            .fill({ color: 0xffffff })
            .stroke({ color: 0x1c1c1c, width: 3 });

        this.barFill = new Graphics();

        barContainer.addChild(track, this.barFill);
        this.content.addChild(barContainer);

        // Loading percentage text
        this.percentText = new Text({
            text: "Loading... 0%",
            style: {
                fontFamily: FONT,
                fontSize: 16,
                fontWeight: "bold",
                fill: "#55504a",
            },
        });
        this.percentText.anchor.set(0.5);
        this.percentText.position.set(centerX, centerY + 34);
        this.content.addChild(this.percentText);

        this.resize();
        this._resizeListener = () => this.resize();
        window.addEventListener("resize", this._resizeListener);
    }

    public resize() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        this.bg.clear().rect(0, 0, w, h).fill({ color: 0xfaf9f5 });

        if (isPortraitScreen(w, h)) {
            const portraitDesignW = 460;
            const scale = Math.min(w / portraitDesignW, h / DESIGN_HEIGHT);
            this.content.scale.set(scale);
            this.content.position.set(
                w / 2 - (DESIGN_WIDTH / 2) * scale,
                (h - DESIGN_HEIGHT * scale) / 2
            );
        } else {
            fitToScreen(this.content, w, h);
        }
    }

    public setProgress(progress: number) {
        const clamped = Math.max(0, Math.min(1, progress));

        gsap.to(this.currentProgress, {
            value: clamped,
            duration: 0.2,
            ease: "power2.out",
            overwrite: "auto",
            onUpdate: () => {
                const p = this.currentProgress.value;
                const maxFillW = this.barWidth - this.barPad * 2;
                const fillW = Math.max(0, maxFillW * p);
                const fillH = this.barHeight - this.barPad * 2;

                this.barFill.clear();
                if (fillW > 2) {
                    this.barFill
                        .roundRect(this.barPad, this.barPad, fillW, fillH, 6)
                        .fill({ color: 0x9ec5f8 });
                }
                const pct = Math.round(p * 100);
                this.percentText.text = pct >= 100 ? "Ready!" : `Loading... ${pct}%`;
            },
        });
    }

    public async fadeOut(): Promise<void> {
        this.setProgress(1);
        await new Promise((r) => setTimeout(r, 220));
        await gsap.to(this, {
            alpha: 0,
            duration: 0.35,
            ease: "power2.out",
        });
    }

    public destroy(options?: any) {
        if (this._resizeListener) {
            window.removeEventListener("resize", this._resizeListener);
        }
        gsap.killTweensOf(this.currentProgress);
        gsap.killTweensOf(this);
        super.destroy(options);
    }
}
