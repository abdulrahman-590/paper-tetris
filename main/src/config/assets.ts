import { Assets } from "pixi.js";

export const ASSETS = {
  GAME_BG: "/assets/game_bg.png",
  GAMEPLAY_BG: "/assets/gameplay_bg.png",
  GRID: "/assets/grid2.png",
  GRID_FRAME: "/assets/Minimalist Tetris Grid Frame.png",
  HIGH_SCORE: "/assets/high_score.png",
  LEVEL: "/assets/level.png",
  NEXT: "/assets/next.png",

  PLAY_BTN: "/assets/playBtn.png",
  PAUSE_BTN: "/assets/pauseBtn.png",
  SPEAKER: "/assets/speaker.png",
  SPEAKER_OFF: "/assets/speakerOff.png",
  
  // Menu Screen Assets
  PLAY_BTN_MENU: "/assets/playBtn_menu.png",
  MENU_PLAY_BTN: "/assets/playBtn_menu.png",
  SETTINGS_BTN_MENU: "/assets/settingsBtn_menu.png",
  MENU_SETTINGS_BTN: "/assets/settingsBtn_menu.png",
  ARROW_MENU: "/assets/arrowMenu.png",
  MENU_ARROW: "/assets/arrowMenu.png",
  
  SCORE: "/assets/score.png",
  SETTINGS_BTN: "/assets/settings_btn.png",
  TETRIS_LOGO: "/assets/tetris_logo.png",

  GAME_OVER: "/assets/gameOver.png",
  RESET: "/assets/resetButton.png",
  HOME: "/assets/homeButton.png",

  // Crumpled Paper & Settings Modal Assets
  CRUMPLE_1: "/assets/crumple_1.png",
  CRUMPLE_2: "/assets/crumple_2.png",
  CRUMPLE_3: "/assets/crumple_3.png",
  CRUMPLE_4: "/assets/crumple_4.png",
  CROSS_BTN: "/assets/cross_btn.png",
  TOGGLE_ON: "/assets/toggle_on.png",
  TOGGLE_OFF: "/assets/toggle_off.png",
  
  YELLOW_BLOCK: "/assets/blocks/yellow.png",
  RED_BLOCK: "/assets/blocks/red.png",
  ORANGE_BLOCK: "/assets/blocks/orange.png",
  D_BLUE_BLOCK: "/assets/blocks/d_blue.png",
  L_BLUE_BLOCK: "/assets/blocks/l_blue.png",
  GREEN_BLOCK: "/assets/blocks/green.png",
  PURPLE_BLOCK: "/assets/blocks/purple.png",

};

export type AssetKey = keyof typeof ASSETS;
export type AssetPath = (typeof ASSETS)[AssetKey];

// Individual named exports for convenience
export const {
  GAME_BG,
  GAMEPLAY_BG,
  GRID,
  GRID_FRAME,
  HIGH_SCORE,
  LEVEL,
  NEXT,
  PLAY_BTN,
  PAUSE_BTN,
  SPEAKER,
  SPEAKER_OFF,
  PLAY_BTN_MENU,
  MENU_PLAY_BTN,
  SETTINGS_BTN_MENU,
  MENU_SETTINGS_BTN,
  ARROW_MENU,
  MENU_ARROW,
  SCORE,
  SETTINGS_BTN,
  TETRIS_LOGO,
  GAME_OVER,
  RESET,
  HOME,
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
