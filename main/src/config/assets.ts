import { Assets } from "pixi.js";

export const ASSETS = {
  GAME_BG: "/assets/game_bg.webp",
  GAMEPLAY_BG: "/assets/gameplay_bg.webp",
  GRID: "/assets/grid2.webp",
  HIGH_SCORE: "/assets/high_score.webp",
  LEVEL: "/assets/level.webp",
  NEXT: "/assets/next.webp",

  PLAY_BTN: "/assets/playBtn.webp",
  PAUSE_BTN: "/assets/pauseBtn.webp",

  // Menu Screen Assets
  PLAY_BTN_MENU: "/assets/playBtn_menu.webp",
  SETTINGS_BTN_MENU: "/assets/settingsBtn_menu.webp",
  ARROW_MENU: "/assets/arrowMenu.webp",

  SCORE: "/assets/score.webp",
  SETTINGS_BTN: "/assets/settings_btn.webp",
  TETRIS_LOGO: "/assets/tetris_logo.webp",

  GAME_OVER: "/assets/gameOver.webp",
  RESET: "/assets/resetButton.webp",
  HOME: "/assets/homeButton.webp",

  // Crumpled Paper & Settings Modal Assets
  CRUMPLE_1: "/assets/crumple_1.webp",
  CRUMPLE_2: "/assets/crumple_2.webp",
  CRUMPLE_3: "/assets/crumple_3.webp",
  CRUMPLE_4: "/assets/crumple_4.webp",
  CROSS_BTN: "/assets/cross_btn.webp",
  TOGGLE_ON: "/assets/toggle_on.webp",
  TOGGLE_OFF: "/assets/toggle_off.webp",

  YELLOW_BLOCK: "/assets/blocks/yellow.webp",
  RED_BLOCK: "/assets/blocks/red.webp",
  ORANGE_BLOCK: "/assets/blocks/orange.webp",
  D_BLUE_BLOCK: "/assets/blocks/d_blue.webp",
  L_BLUE_BLOCK: "/assets/blocks/l_blue.webp",
  GREEN_BLOCK: "/assets/blocks/green.webp",
  PURPLE_BLOCK: "/assets/blocks/purple.webp",
};

export type AssetKey = keyof typeof ASSETS;
export type AssetPath = (typeof ASSETS)[AssetKey];

// Individual named exports for convenience
export const {
  GAME_BG,
  GAMEPLAY_BG,
  GRID,
  HIGH_SCORE,
  LEVEL,
  NEXT,
  PLAY_BTN,
  PAUSE_BTN,
  PLAY_BTN_MENU,
  SETTINGS_BTN_MENU,
  ARROW_MENU,
  SCORE,
  SETTINGS_BTN,
  TETRIS_LOGO,
  GAME_OVER,
  RESET,
  HOME,
  CRUMPLE_1,
  CRUMPLE_2,
  CRUMPLE_3,
  CRUMPLE_4,
  CROSS_BTN,
  TOGGLE_ON,
  TOGGLE_OFF,
} = ASSETS;

// Array of all asset paths for batch preloading (deduplicated)
export const ALL_ASSETS: readonly AssetPath[] = Array.from(new Set(Object.values(ASSETS)));

export async function load_assets(onProgress?: (progress: number) => void) {
    let loaded = 0;
    const total = ALL_ASSETS.length;
    onProgress?.(0);

    await Promise.all(
        ALL_ASSETS.map(async (asset) => {
            await Assets.load(asset);
            loaded++;
            onProgress?.(loaded / total);
        })
    );
}
