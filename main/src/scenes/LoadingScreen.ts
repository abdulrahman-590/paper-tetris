import { Container, Graphics, Text } from "pixi.js";
import gsap from "gsap";

const FONT = "Comic Sans MS, Chalkboard SE, Arial, sans-serif";

export class LoadingScreen extends Container {
    private barFill: Graphics;
    private percentText: Text;
    private barWidth = 320;
    private barHeight = 26;
    private barPad = 4;
    private currentProgress = { value: 0 };
    private blockTweens: gsap.core.Tween[] = [];

    constructor() {
        super();

        const screenW = window.innerWidth;
        const screenH = window.innerHeight;
        const centerX = screenW / 2;
        const centerY = screenH / 2;

        // 1. Clean warm paper background
        const bg = new Graphics()
            .rect(0, 0, screenW, screenH)
            .fill({ color: 0xfaf9f5 });
        this.addChild(bg);

        // 2. Animated row of 4 hand-drawn pastel Tetris blocks bouncing in a wave
        const blocksRow = new Container();
        const colors = [0xf4a3a3, 0xf7d859, 0x9ec5f8, 0xa8e09a]; // pink, yellow, blue, green
        const blockSize = 34;
        const gap = 10;
        const totalRowW = colors.length * blockSize + (colors.length - 1) * gap;

        colors.forEach((color, i) => {
            const block = new Graphics()
                .roundRect(-blockSize / 2, -blockSize / 2, blockSize, blockSize, 5)
                .fill({ color })
                .stroke({ color: 0x1c1c1c, width: 2.8, join: "round" });

            block.position.set(
                -totalRowW / 2 + blockSize / 2 + i * (blockSize + gap),
                0
            );
            blocksRow.addChild(block);

            const tween = gsap.to(block, {
                y: -14,
                rotation: i % 2 === 0 ? -0.1 : 0.1,
                duration: 0.42,
                delay: i * 0.1,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
            });
            this.blockTweens.push(tween);
        });

        blocksRow.position.set(centerX, centerY - 70);
        this.addChild(blocksRow);

        // 3. Hand-drawn title
        const title = new Text({
            text: "PAPER TETRIS",
            style: {
                fontFamily: FONT,
                fontSize: 34,
                fontWeight: "bold",
                fill: "#1c1c1c",
                letterSpacing: 2,
            },
        });
        title.anchor.set(0.5);
        title.position.set(centerX, centerY - 12);
        this.addChild(title);

        // 4. Hand-drawn progress bar track + animated fill
        const barContainer = new Container();
        barContainer.position.set(centerX - this.barWidth / 2, centerY + 26);

        const track = new Graphics()
            .roundRect(0, 0, this.barWidth, this.barHeight, 10)
            .fill({ color: 0xffffff })
            .stroke({ color: 0x1c1c1c, width: 3 });

        this.barFill = new Graphics();

        barContainer.addChild(track, this.barFill);
        this.addChild(barContainer);

        // 5. Loading percentage text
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
        this.percentText.position.set(centerX, centerY + 74);
        this.addChild(this.percentText);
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
        this.blockTweens.forEach((t) => t.kill());
        gsap.killTweensOf(this.currentProgress);
        gsap.killTweensOf(this);
        super.destroy(options);
    }
}
