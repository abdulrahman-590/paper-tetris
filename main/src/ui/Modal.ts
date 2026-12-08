import { Assets, Container, Graphics, Sprite } from "pixi.js";
import { ASSETS } from "../config/assets";
import { playPaperCrumple, playPaperUnfold } from "../animations/PaperCrumpleAnimation";

export class Modal extends Container {
    protected darkOverlay: Graphics;
    protected paperSprite: Sprite;
    protected content: Container;
    protected modalWidth: number;
    protected modalHeight: number;
    protected isAnimating = false;
    protected isOpen = false;
    private _resizeListener?: () => void;

    constructor(modalWidth: number, modalHeight: number) {
        super();
        this.modalWidth = modalWidth;
        this.modalHeight = modalHeight;

        this.darkOverlay = new Graphics();
        this.darkOverlay.alpha = 0;
        this.darkOverlay.eventMode = "static";
        this.addChild(this.darkOverlay);

        this.paperSprite = new Sprite(Assets.get(ASSETS.CRUMPLE_1));
        this.paperSprite.anchor.set(0.5);
        this.addChild(this.paperSprite);

        this.content = new Container();
        this.content.pivot.set(modalWidth / 2, modalHeight / 2);
        this.content.alpha = 0;
        this.content.visible = false;
        this.addChild(this.content);

        this.resize();
        this._resizeListener = () => this.resize();
        window.addEventListener("resize", this._resizeListener);

        // Automatically play the crumple unfold animation whenever this modal is added to the stage
        this.on("added", () => {
            this.resize();
            void this.open();
        });
    }

    private getModalScale(): number {
        const w = window.innerWidth;
        const h = window.innerHeight;
        return Math.min(1.15, (w * 0.9) / this.modalWidth, (h * 0.9) / this.modalHeight);
    }

    public resize() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const scale = this.getModalScale();

        this.darkOverlay.clear().rect(0, 0, w, h).fill({ color: 0x000000, alpha: 0.55 });

        this.content.scale.set(scale);
        this.content.position.set(w / 2, h / 2);

        this.paperSprite.x = w / 2;
        if (this.isOpen && !this.isAnimating) {
            this.paperSprite.y = h / 2;
            this.paperSprite.width = this.modalWidth * scale;
            this.paperSprite.height = this.modalHeight * scale;
        }
    }

    public async open(): Promise<void> {
        if (this.isAnimating || this.isOpen) return;
        this.isAnimating = true;
        const scale = this.getModalScale();
        this.paperSprite.x = window.innerWidth / 2;
        this.content.scale.set(scale);
        this.content.position.set(window.innerWidth / 2, window.innerHeight / 2);

        await playPaperUnfold(
            this.paperSprite,
            this.content,
            this.darkOverlay,
            this.modalWidth * scale,
            this.modalHeight * scale,
            window.innerHeight
        );
        this.isAnimating = false;
        this.isOpen = true;
    }

    public async close(): Promise<void> {
        if (this.isAnimating || !this.isOpen) return;
        this.isAnimating = true;
        this.isOpen = false;
        const scale = this.getModalScale();

        await playPaperCrumple(
            this.paperSprite,
            this.content,
            this.darkOverlay,
            this.modalWidth * scale,
            this.modalHeight * scale,
            window.innerHeight
        );
        this.isAnimating = false;
        this.emit("close");
    }

    public destroy(options?: any) {
        if (this._resizeListener) {
            window.removeEventListener("resize", this._resizeListener);
        }
        super.destroy(options);
    }
}
