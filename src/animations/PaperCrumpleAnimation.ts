import { Assets, Container, Graphics, Sprite, Texture } from "pixi.js";
import gsap from "gsap";
import { ASSETS } from "../config/assets";

function getCrumpleFrames(): Texture[] {
    return [
        Assets.get(ASSETS.CRUMPLE_1),
        Assets.get(ASSETS.CRUMPLE_2),
        Assets.get(ASSETS.CRUMPLE_3),
        Assets.get(ASSETS.CRUMPLE_4),
    ];
}

function getFrameSizes(targetW: number, targetH: number): [number, number][] {
    const ball = Math.min(targetW, targetH) * 0.58;
    return [
        [ball, ball],                                                           // crumple_1: tight ball
        [Math.max(ball * 1.18, targetW * 0.66), Math.max(ball * 1.18, targetH * 0.78)], // crumple_2: loosening
        [targetW * 0.93, targetH * 0.96],                                       // crumple_3: wrinkled
        [targetW, targetH],                                                     // crumple_4: flat card
    ];
}

function setPaperFrame(sprite: Sprite, frames: Texture[], sizes: [number, number][], index: number) {
    const [w, h] = sizes[index];
    sprite.texture = frames[index];
    sprite.width = w;
    sprite.height = h;
}

/**
 * Tosses a crumpled paper ball up from below the screen, snaps it through
 * crumple_1 -> crumple_4 (scaled to targetW x targetH), and fades in `uiContent`.
 */
export function playPaperUnfold(
    paperSprite: Sprite,
    uiContent: Container,
    darkOverlay: Graphics,
    targetW: number,
    targetH: number,
    screenH: number
): Promise<void> {
    const frames = getCrumpleFrames();
    const sizes = getFrameSizes(targetW, targetH);
    const centerY = screenH / 2;

    setPaperFrame(paperSprite, frames, sizes, 0);
    paperSprite.y = screenH + 130;
    paperSprite.rotation = -0.5;
    uiContent.visible = false;
    uiContent.alpha = 0;

    return new Promise((resolve) => {
        gsap.timeline({ onComplete: resolve })
            .to(darkOverlay, { alpha: 1, duration: 0.3, ease: "power2.out" }, 0)
            .to(paperSprite, { y: centerY, rotation: 0.08, duration: 0.34, ease: "back.out(1.2)" }, 0)
            .call(() => { setPaperFrame(paperSprite, frames, sizes, 1); paperSprite.rotation = -0.05; }, [], 0.34)
            .call(() => { setPaperFrame(paperSprite, frames, sizes, 2); paperSprite.rotation = 0.03; }, [], 0.43)
            .call(() => {
                setPaperFrame(paperSprite, frames, sizes, 3);
                paperSprite.rotation = 0;
                uiContent.visible = true;
            }, [], 0.52)
            .to(uiContent, { alpha: 1, duration: 0.16, ease: "power2.out" }, 0.53);
    });
}

/**
 * Hides `uiContent`, snaps the paper sheet back through crumple_4 -> crumple_1,
 * and drops the crumpled ball down off-screen.
 */
export function playPaperCrumple(
    paperSprite: Sprite,
    uiContent: Container,
    darkOverlay: Graphics,
    targetW: number,
    targetH: number,
    screenH: number
): Promise<void> {
    const frames = getCrumpleFrames();
    const sizes = getFrameSizes(targetW, targetH);
    const centerY = screenH / 2;

    return new Promise((resolve) => {
        gsap.timeline({ onComplete: resolve })
            .to(uiContent, { alpha: 0, duration: 0.09, ease: "power1.in" }, 0)
            .call(() => { uiContent.visible = false; }, [], 0.09)
            .call(() => { setPaperFrame(paperSprite, frames, sizes, 2); paperSprite.rotation = -0.04; }, [], 0.10)
            .call(() => { setPaperFrame(paperSprite, frames, sizes, 1); paperSprite.rotation = 0.08; }, [], 0.19)
            .call(() => { setPaperFrame(paperSprite, frames, sizes, 0); paperSprite.rotation = 0.16; }, [], 0.28)
            .to(paperSprite, { y: centerY - 22, duration: 0.1, ease: "power2.out" }, 0.28)
            .to(paperSprite, { y: screenH + 150, rotation: 0.95, duration: 0.34, ease: "power2.in" }, 0.38)
            .to(darkOverlay, { alpha: 0, duration: 0.28, ease: "power2.in" }, 0.40);
    });
}
