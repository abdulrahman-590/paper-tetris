import { Application, Assets, Container, Graphics, Rectangle, Sprite } from "pixi.js";
import gsap from "gsap";
import { ASSETS } from "../config/assets";

/**
 * Plays a "Tetris Block Wipe" transition:
 * Hand-drawn outlined Tetris blocks cascade down from the top to stack & fill the screen,
 * flash like a Tetris line-clear, and drop out the bottom to reveal the Game screen.
 */
export function playTetrisBlockWipeTransition(
    app: Application,
    sourceContainer: Container
): Promise<void> {
    return new Promise((resolve) => {
        const W = app.screen.width;
        const H = app.screen.height;

        // Snapshot menu so it stays visible behind the blocks until the wall covers the screen
        const texture = app.renderer.generateTexture({
            target: sourceContainer,
            frame: new Rectangle(0, 0, W, H),
        });

        const wipeContainer = new Container();

        const menuSprite = new Sprite(texture);
        menuSprite.width = W;
        menuSprite.height = H;
        wipeContainer.addChild(menuSprite);

        const blocksLayer = new Container();
        wipeContainer.addChild(blocksLayer);

        // White flash overlay for the Tetris line-clear moment
        const flashGfx = new Graphics();
        flashGfx.rect(0, 0, W, H).fill({ color: 0xffffff });
        flashGfx.alpha = 0;
        wipeContainer.addChild(flashGfx);

        app.stage.addChild(wipeContainer);

        const blockAssets = [
            ASSETS.YELLOW_BLOCK,
            ASSETS.RED_BLOCK,
            ASSETS.ORANGE_BLOCK,
            ASSETS.D_BLUE_BLOCK,
            ASSETS.L_BLUE_BLOCK,
            ASSETS.GREEN_BLOCK,
            ASSETS.PURPLE_BLOCK,
        ];

        // Build a full-screen grid of hand-drawn Tetris blocks
        const cols = 12;
        const cellSize = Math.ceil(W / cols);
        const rows = Math.ceil(H / cellSize);

        // Assign colors in mini tetromino-like 2-4 cell clusters so it reads as real Tetris pieces
        const colorGrid: number[][] = Array.from({ length: rows }, () => Array(cols).fill(-1));
        const tetrominoShapes: [number, number][][] = [
            [[0, 0], [0, 1], [0, 2], [0, 3]],         // I
            [[0, 0], [0, 1], [1, 0], [1, 1]],         // O
            [[0, 0], [0, 1], [0, 2], [1, 1]],         // T
            [[0, 0], [1, 0], [1, 1], [1, 2]],         // J
            [[0, 2], [1, 0], [1, 1], [1, 2]],         // L
            [[0, 1], [0, 2], [1, 0], [1, 1]],         // S
            [[0, 0], [0, 1], [1, 1], [1, 2]],         // Z
        ];

        let colorCounter = 0;
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (colorGrid[r][c] !== -1) continue;
                const shape = tetrominoShapes[(r * 5 + c * 3) % tetrominoShapes.length];
                const colorIdx = colorCounter % blockAssets.length;
                colorCounter++;
                for (const [dr, dc] of shape) {
                    const nr = r + dr;
                    const nc = c + dc;
                    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && colorGrid[nr][nc] === -1) {
                        colorGrid[nr][nc] = colorIdx;
                    }
                }
            }
        }

        const blockRows: Container[][] = Array.from({ length: rows }, () => []);

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const colorIdx = colorGrid[r][c] >= 0 ? colorGrid[r][c] : (r + c) % blockAssets.length;
                const cell = new Container();

                const sprite = new Sprite(Assets.get(blockAssets[colorIdx]));
                sprite.width = cellSize;
                sprite.height = cellSize;

                const border = new Graphics();
                border.rect(0, 0, cellSize, cellSize).stroke({ width: 3, color: 0x1c1c1c });

                cell.addChild(sprite, border);
                cell.x = c * cellSize;
                cell.y = r * cellSize - H - cellSize * 2; // Start above top of screen
                blocksLayer.addChild(cell);
                blockRows[r].push(cell);
            }
        }

        const tl = gsap.timeline({
            onComplete: () => {
                app.stage.removeChild(wipeContainer);
                wipeContainer.destroy({ children: true });
                texture.destroy(true);
                resolve();
            },
        });

        // Phase 1: Drop blocks in from bottom row up (stacking to fill screen)
        const dropDuration = 0.46;
        const rowStagger = 0.065;
        for (let r = rows - 1; r >= 0; r--) {
            const stackOrder = rows - 1 - r;
            const targetY = r * cellSize;
            for (let c = 0; c < cols; c++) {
                const sprite = blockRows[r][c];
                const colJitter = ((c * 7 + r * 3) % 5) * 0.026;
                tl.to(
                    sprite,
                    {
                        y: targetY,
                        duration: dropDuration,
                        ease: "power2.in",
                    },
                    stackOrder * rowStagger + colJitter
                );
            }
        }

        const fullCoveredTime = (rows - 1) * rowStagger + dropDuration + 0.12;

        // Swap out menu snapshot once wall completely covers the screen (Game is directly underneath)
        tl.call(() => {
            menuSprite.visible = false;
        }, [], fullCoveredTime);

        // Phase 2: Crisp Tetris line-clear flash
        tl.to(flashGfx, { alpha: 0.6, duration: 0.08, ease: "power2.out" }, fullCoveredTime)
            .to(flashGfx, { alpha: 0, duration: 0.11, ease: "power2.in" }, fullCoveredTime + 0.08);

        // Phase 3: Snappy drop-out (bottom row first) to reveal the live Game screen
        const clearStart = fullCoveredTime + 0.14;
        for (let r = rows - 1; r >= 0; r--) {
            const exitOrder = rows - 1 - r;
            for (let c = 0; c < cols; c++) {
                const sprite = blockRows[r][c];
                const colJitter = ((c * 5 + r * 2) % 4) * 0.014;
                tl.to(
                    sprite,
                    {
                        y: H + cellSize * 2 + r * cellSize * 0.15,
                        duration: 0.28,
                        ease: "power2.in",
                    },
                    clearStart + exitOrder * 0.03 + colJitter
                );
            }
        }
    });
}
