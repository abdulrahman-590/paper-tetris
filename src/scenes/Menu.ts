import { Assets, Container, Sprite, Text } from "pixi.js";
import { ASSETS } from "../config/assets";
import { SOUND_MANAGER } from "../main";
import gsap from "gsap";

export interface MenuButton extends Sprite {
    baseScaleX: number;
    baseScaleY: number;
}

export class Menu extends Container {
    selectedIndex: number = 0;
    buttons: MenuButton[] = [];
    leftArrow: Sprite;
    rightArrow: Sprite;
    hScoreText: Text;
    onPlay?: () => void;
    onSettings?: () => void;
    private _keyListener?: (event: KeyboardEvent) => void;

    constructor(onPlay?: () => void, onSettings?: () => void) {
        super();
        this.onPlay = onPlay;
        this.onSettings = onSettings;

        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        const centerX = screenWidth / 2;

        // 1. Background
        const bg = new Sprite(Assets.get(ASSETS.GAMEPLAY_BG));
        bg.width = screenWidth;
        bg.height = screenHeight;
        this.addChild(bg);

        // 2. Menu Content Container
        const menuContainer = new Container();
        this.addChild(menuContainer);

        // Dimensions (proportional to reference layout)
        const logoWidth = Math.min(screenWidth * 0.50, 740);
        const logoHeight = logoWidth / 3; // Exact 3:1 aspect ratio (2364x788)

        const btnWidth = 275;
        const playHeight = 60;
        const settingsHeight = 55;

        const hScoreWidth = 310;
        const hScoreHeight = 103;

        // Vertical positions (logo anchored near top, controls spaced below)
        const logoY = Math.max(logoHeight / 2 + 20, screenHeight * 0.21);
        const playY = logoY + logoHeight / 2 + 45 + playHeight / 2;
        const settingsY = playY + playHeight / 2 + 22 + settingsHeight / 2;
        const highScoreY = settingsY + settingsHeight / 2 + 38 + hScoreHeight / 2;

        // 3. Tetris Logo
        const logo = new Sprite(Assets.get(ASSETS.TETRIS_LOGO));
        logo.width = logoWidth;
        logo.height = logoHeight;
        logo.anchor.set(0.5);
        logo.position.set(centerX, logoY);
        menuContainer.addChild(logo);

        // 4. Play Button
        const playBtn = new Sprite(Assets.get(ASSETS.PLAY_BTN_MENU)) as MenuButton;
        playBtn.width = btnWidth;
        playBtn.height = playHeight;
        playBtn.anchor.set(0.5);
        playBtn.position.set(centerX, playY);
        playBtn.eventMode = "static";
        playBtn.cursor = "pointer";
        playBtn.baseScaleX = playBtn.scale.x;
        playBtn.baseScaleY = playBtn.scale.y;

        playBtn.on("pointerenter", () => {
            if (this.selectedIndex !== 0) {
                this.selectedIndex = 0;
                this.updateSelection(true);
                SOUND_MANAGER.playButtonEffect();
            }
        });
        playBtn.on("pointerdown", () => {
            this.selectedIndex = 0;
            this.activateSelected();
        });

        // 5. Settings Button
        const settingsBtn = new Sprite(Assets.get(ASSETS.SETTINGS_BTN_MENU)) as MenuButton;
        settingsBtn.width = btnWidth;
        settingsBtn.height = settingsHeight;
        settingsBtn.anchor.set(0.5);
        settingsBtn.position.set(centerX, settingsY);
        settingsBtn.eventMode = "static";
        settingsBtn.cursor = "pointer";
        settingsBtn.baseScaleX = settingsBtn.scale.x;
        settingsBtn.baseScaleY = settingsBtn.scale.y;

        settingsBtn.on("pointerenter", () => {
            if (this.selectedIndex !== 1) {
                this.selectedIndex = 1;
                this.updateSelection(true);
                SOUND_MANAGER.playButtonEffect();
            }
        });
        settingsBtn.on("pointerdown", () => {
            this.selectedIndex = 1;
            this.activateSelected();
        });

        this.buttons = [playBtn, settingsBtn];
        menuContainer.addChild(playBtn, settingsBtn);

        // 6. Selection Arrows (flanking the active button)
        const arrowTexture = Assets.get(ASSETS.ARROW_MENU);
        const arrowWidth = 26;
        const arrowHeight = 32;
        const arrowSpacing = btnWidth / 2 + 20;

        // Right arrow: points left (◀) naturally
        this.rightArrow = new Sprite(arrowTexture);
        this.rightArrow.width = arrowWidth;
        this.rightArrow.height = arrowHeight;
        this.rightArrow.anchor.set(0.5);
        this.rightArrow.position.set(centerX + arrowSpacing, playY);

        // Left arrow: flipped horizontally to point right (▶)
        this.leftArrow = new Sprite(arrowTexture);
        this.leftArrow.width = arrowWidth;
        this.leftArrow.height = arrowHeight;
        this.leftArrow.anchor.set(0.5);
        this.leftArrow.scale.x = -Math.abs(this.leftArrow.scale.x);
        this.leftArrow.position.set(centerX - arrowSpacing, playY);

        menuContainer.addChild(this.leftArrow, this.rightArrow);

        // Arrow idle bobbing animation (subtle breathing effect)
        gsap.to(this.leftArrow, {
            x: `-=${5}`,
            duration: 0.5,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
        });
        gsap.to(this.rightArrow, {
            x: `+=${5}`,
            duration: 0.5,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
        });

        // 7. Highest Score Display Card
        const highScoreCard = new Sprite(Assets.get(ASSETS.HIGH_SCORE));
        highScoreCard.width = hScoreWidth;
        highScoreCard.height = hScoreHeight;
        highScoreCard.anchor.set(0.5);
        highScoreCard.position.set(centerX, highScoreY);
        menuContainer.addChild(highScoreCard);

        // High score number text placed inside the yellow scribble strip
        // In 1056x352 texture, yellow bar center is (656, 232) -> dx=+128 (+12.1%), dy=+56 (+15.9%)
        const scoreCenterX = centerX + hScoreWidth * 0.121;
        const scoreCenterY = highScoreY + hScoreHeight * 0.159;

        this.hScoreText = new Text({
            text: "0",
            style: {
                fontFamily: "Arial",
                fontSize: 28,
                fontWeight: "bold",
                fill: "#3d2b15"
            }
        });
        this.hScoreText.anchor.set(0.5);
        this.hScoreText.position.set(scoreCenterX, scoreCenterY);
        menuContainer.addChild(this.hScoreText);

        // 8. Keyboard Navigation
        this._keyListener = (event: KeyboardEvent) => {
            if (!this.visible || !this.parent || !this.interactiveChildren) return;

            if (event.key === "ArrowUp") {
                this.selectedIndex = (this.selectedIndex - 1 + this.buttons.length) % this.buttons.length;
                this.updateSelection(true);
                SOUND_MANAGER.playButtonEffect();
            } else if (event.key === "ArrowDown") {
                this.selectedIndex = (this.selectedIndex + 1) % this.buttons.length;
                this.updateSelection(true);
                SOUND_MANAGER.playButtonEffect();
            } else if (event.key === "Enter" || event.key === " ") {
                this.activateSelected();
            }
        };
        window.addEventListener("keydown", this._keyListener);

        // Initial selection state
        this.updateSelection(false);
    }

    updateSelection(animate: boolean = true) {
        const targetBtn = this.buttons[this.selectedIndex];
        if (!targetBtn) return;

        const targetY = targetBtn.y;

        // Button highlight feedback
        this.buttons.forEach((btn, index) => {
            const isSelected = index === this.selectedIndex;
            gsap.to(btn.scale, {
                x: isSelected ? btn.baseScaleX * 1.05 : btn.baseScaleX,
                y: isSelected ? btn.baseScaleY * 1.05 : btn.baseScaleY,
                duration: 0.15,
                ease: "back.out(2)",
                overwrite: "auto"
            });
        });

        // Move arrows to active button
        if (animate) {
            gsap.to([this.leftArrow, this.rightArrow], {
                y: targetY,
                duration: 0.18,
                ease: "power2.out",
                overwrite: "auto"
            });
        } else {
            this.leftArrow.y = targetY;
            this.rightArrow.y = targetY;
        }
    }

    activateSelected() {
        const selectedBtn = this.buttons[this.selectedIndex];
        if (!selectedBtn) return;

        SOUND_MANAGER.playButtonEffect();

        // Click bounce animation before calling callback
        gsap.timeline()
            .to(selectedBtn.scale, {
                x: selectedBtn.baseScaleX * 0.94,
                y: selectedBtn.baseScaleY * 0.94,
                duration: 0.08,
                ease: "power1.in"
            })
            .to(selectedBtn.scale, {
                x: selectedBtn.baseScaleX * 1.05,
                y: selectedBtn.baseScaleY * 1.05,
                duration: 0.12,
                ease: "back.out(2)",
                onComplete: () => {
                    if (this.selectedIndex === 0) {
                        this.emit("play");
                        this.onPlay?.();
                    } else if (this.selectedIndex === 1) {
                        this.emit("settings");
                        this.onSettings?.();
                    }
                }
            });
    }

    setHighestScore(score: string | number) {
        const num = Number(score) || 0;
        this.hScoreText.text = num.toLocaleString();
    }

    destroy(options?: any) {
        if (this._keyListener) {
            window.removeEventListener("keydown", this._keyListener);
        }
        super.destroy(options);
    }
}
