import { Application } from "pixi.js";
import { Menu } from "./scenes/Menu";
import { load_assets } from "./config/assets";
import { Game } from "./scenes/Game";
import { playTetrisBlockWipeTransition } from "./animations/TetrisBlockWipeTransition";
import { SettingsModal, type SettingsState } from "./ui/SettingsModal";
import { SoundManager } from "./game/SoundManager";
import { ScoreManager } from "./game/ScoreManager";

const WINDOW_WIDTH = window.innerWidth;
const WINDOW_HEIGHT = window.innerHeight;


await load_assets();

export const SOUND_MANAGER = new SoundManager()
export const SCORE_MANAGER = new ScoreManager()

const menu = new Menu();
menu.setHighestScore(SCORE_MANAGER.getHighestScore())

const app = new Application()
await app.init({
    width: WINDOW_WIDTH,
    height: WINDOW_HEIGHT,
    backgroundColor: "#fff",
    resizeTo: window,
    resolution: window.devicePixelRatio,
    autoDensity: true,
    antialias: true,
})
document.body.appendChild(app.canvas)
app.stage.addChild(menu)

let isTransitioning = false;

let gameSettings: SettingsState = {
    sfx: true,
    music: true,
    ghostPiece: true,
};

let activeSettingsModal: SettingsModal | null = null;
let isInGame = false;

async function openSettingsModal(onClose: () => void) {
    if (isTransitioning || activeSettingsModal) return;

    SOUND_MANAGER.stopMusic();

    const settingsModal = new SettingsModal(app, gameSettings);
    activeSettingsModal = settingsModal;
    app.stage.addChild(settingsModal);

    settingsModal.on("change", (updated: SettingsState) => {
        gameSettings = updated;
        SOUND_MANAGER.effectsOn = updated.sfx;
        SOUND_MANAGER.musicOn = updated.music;
    });

    settingsModal.on("close", () => {
        app.stage.removeChild(settingsModal);
        settingsModal.destroy({ children: true });
        activeSettingsModal = null;
        onClose();
    });

    await settingsModal.open();
}

menu.on("play", async () => {
    if (isTransitioning) return;
    isTransitioning = true;
    isInGame = true;
    if (SOUND_MANAGER.musicOn) SOUND_MANAGER.playMusic();

    const gameScreen = new Game()
    app.stage.addChildAt(gameScreen, 0)

    const tearPromise = playTetrisBlockWipeTransition(app, menu)
    app.stage.removeChild(menu)
    await tearPromise

    isTransitioning = false;

    gameScreen.handleKeys()
    const tick = (ticker) => gameScreen.gameLoop(ticker)
    app.ticker.add(tick)

    gameScreen.on("settings", async () => {
        if (isTransitioning || activeSettingsModal) return;
        const prevState = gameScreen.gameState;
        if (prevState === "PLAYING") {
            gameScreen.gameState = "PAUSED";
        }
        gameScreen.interactiveChildren = false;

        await openSettingsModal(() => {
            gameScreen.gameState = prevState;
            gameScreen.interactiveChildren = true;
            if (prevState === "PLAYING" && SOUND_MANAGER.musicOn) {
                SOUND_MANAGER.resumeMusic();
            }
        });
    });

    gameScreen.on("menu", async () => {
        SOUND_MANAGER.stopMusic()
        menu.setHighestScore(SCORE_MANAGER.getHighestScore())
        isInGame = false;
        if (isTransitioning) return;
        app.ticker.remove(tick)

        isTransitioning = true
        app.stage.addChildAt(menu, 0)
        const anim = playTetrisBlockWipeTransition(app, gameScreen)
        app.stage.removeChild(gameScreen)
        gameScreen.destroy({ children: true })
        await anim

        isTransitioning = false

    })
})

menu.on("settings", async () => {
    if (isTransitioning || activeSettingsModal) return;
    menu.interactiveChildren = false;
    await openSettingsModal(() => {
        menu.interactiveChildren = true;
    });
});

