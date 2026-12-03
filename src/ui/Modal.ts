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

    constructor(modalWidth: number, modalHeight: number) {
        super();
        this.modalWidth = modalWidth;
        this.modalHeight = modalHeight;

        const screenW = window.innerWidth;
        const screenH = window.innerHeight;

        this.darkOverlay = new Graphics()
            .rect(0, 0, screenW, screenH)
            .fill({ color: 0x000000, alpha: 0.55 });
        this.darkOverlay.alpha = 0;
        this.darkOverlay.eventMode = "static";
        this.addChild(this.darkOverlay);

        this.paperSprite = new Sprite(Assets.get(ASSETS.CRUMPLE_1));
        this.paperSprite.anchor.set(0.5);
        this.paperSprite.position.set(screenW / 2, screenH + 130);
        this.addChild(this.paperSprite);

        this.content = new Container();
        this.content.pivot.set(modalWidth / 2, modalHeight / 2);
        this.content.position.set(screenW / 2, screenH / 2);
        this.content.alpha = 0;
        this.content.visible = false;
        this.addChild(this.content);

        // Automatically play the crumple unfold animation whenever this modal is added to the stage
        this.on("added", () => {
            void this.open();
        });
    }

    public async open(): Promise<void> {
        if (this.isAnimating || this.isOpen) return;
        this.isAnimating = true;
        await playPaperUnfold(
            this.paperSprite,
            this.content,
            this.darkOverlay,
            this.modalWidth,
            this.modalHeight,
            window.innerHeight
        );
        this.isAnimating = false;
        this.isOpen = true;
    }

    public async close(): Promise<void> {
        if (this.isAnimating || !this.isOpen) return;
        this.isAnimating = true;
        this.isOpen = false;
        await playPaperCrumple(
            this.paperSprite,
            this.content,
            this.darkOverlay,
            this.modalWidth,
            this.modalHeight,
            window.innerHeight
        );
        this.isAnimating = false;
        this.emit("close");
    }
}
