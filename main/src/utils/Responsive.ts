import type { Container } from "pixi.js";

export const DESIGN_WIDTH = 1280;
export const DESIGN_HEIGHT = 720;

export const PORTRAIT_WIDTH = 540;
export const PORTRAIT_HEIGHT = 960;

export function isPortraitScreen(screenW: number, screenH: number): boolean {
    return screenH > screenW * 1.05;
}

/**
 * Uniformly scales and centers a virtual design-resolution container
 * inside the current viewport dimensions without distortion or clipping.
 */
export function fitToScreen(
    content: Container,
    screenW: number,
    screenH: number,
    designW: number = DESIGN_WIDTH,
    designH: number = DESIGN_HEIGHT
) {
    const scale = Math.min(screenW / designW, screenH / designH);
    content.scale.set(scale);
    content.position.set(
        (screenW - designW * scale) / 2,
        (screenH - designH * scale) / 2
    );
}
