import { Application, Assets, Graphics, Sprite, Text } from "pixi.js";
import { ASSETS } from "../config/assets";
import { HoverScaleButton } from "./HoverScaleButton";
import { Modal } from "./Modal";

export interface SettingsState {
    sfx: boolean;
    music: boolean;
    ghostPiece: boolean;
}

const FONT = "Comic Sans MS, Chalkboard SE, Arial, sans-serif";

export class SettingsModal extends Modal {
    private _escListener?: (event: KeyboardEvent) => void;
    public settings: SettingsState;

    constructor(_app: Application, initialSettings?: Partial<SettingsState>) {
        const w = 500;
        const h = 265;
        super(w, h);

        this.settings = {
            sfx: initialSettings?.sfx ?? true,
            music: initialSettings?.music ?? true,
            ghostPiece: initialSettings?.ghostPiece ?? true,
        };

        const title = new Text({
            text: "Settings",
            style: { fontFamily: FONT, fontSize: 32, fontWeight: "bold", fill: "#1a1a1a" },
        });
        title.anchor.set(0.5);
        title.position.set(w / 2, 42);
        this.content.addChild(title);

        const divider = new Graphics()
            .moveTo(40, 72)
            .lineTo(w - 40, 72)
            .stroke({ color: 0x1c1c1c, width: 2, alpha: 0.2, cap: "round" });
        this.content.addChild(divider);

        const crossSprite = new Sprite(Assets.get(ASSETS.CROSS_BTN));
        crossSprite.setSize(38, 38);
        const crossBtn = new HoverScaleButton(crossSprite, () => this.close(), false);
        crossBtn.position.set(w - 58, 18);
        this.content.addChild(crossBtn);

        const rows: { label: string; key: keyof SettingsState; y: number }[] = [
            { label: "Sound Effects", key: "sfx", y: 120 },
            { label: "Music", key: "music", y: 182 },
        ];

        for (const row of rows) {
            const label = new Text({
                text: row.label,
                style: { fontFamily: FONT, fontSize: 22, fontWeight: "bold", fill: "#1c1c1c" },
            });
            label.anchor.set(0, 0.5);
            label.position.set(54, row.y);
            this.content.addChild(label);

            const toggleSprite = new Sprite(
                Assets.get(this.settings[row.key] ? ASSETS.TOGGLE_ON : ASSETS.TOGGLE_OFF)
            );
            toggleSprite.setSize(84, 36);
            const toggleBtn = new HoverScaleButton(toggleSprite, () => {
                this.settings[row.key] = !this.settings[row.key];
                toggleBtn.texture = Assets.get(
                    this.settings[row.key] ? ASSETS.TOGGLE_ON : ASSETS.TOGGLE_OFF
                );
                this.emit("change", { ...this.settings });
            }, false);
            toggleBtn.position.set(w - 140, row.y - 18);
            this.content.addChild(toggleBtn);
        }

        const hint = new Text({
            text: "← → Move  •  ↑ Rotate  •  Space Drop  •  C Hold",
            style: { fontFamily: FONT, fontSize: 13, fill: "#66625c" },
        });
        hint.anchor.set(0.5);
        hint.position.set(w / 2, h - 28);
        this.content.addChild(hint);

        this._escListener = (e: KeyboardEvent) => {
            if (e.key === "Escape" && this.isOpen && !this.isAnimating) this.close();
        };
        window.addEventListener("keydown", this._escListener);
    }

    public destroy(options?: any) {
        if (this._escListener) window.removeEventListener("keydown", this._escListener);
        super.destroy(options);
    }
}
