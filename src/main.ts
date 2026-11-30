import { Application } from "pixi.js";
import { Menu } from "./menu";
import { load_assets } from "./assets";
import { Game } from "./Game";

const WINDOW_WIDTH = window.innerWidth;
const WINDOW_HEIGHT = window.innerHeight;


await load_assets();

const menu = new Menu();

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

menu.on("play", ()=>{
    app.stage.removeChild(menu)

    const gameScreen = new Game()
    gameScreen.handleKeys()
    app.stage.addChild(gameScreen)
    
    const tick = (ticker) => gameScreen.gameLoop(ticker)
    app.ticker.add(tick)

    gameScreen.on("menu", ()=>{
        app.ticker.remove(tick)
        app.stage.removeChild(gameScreen)
        gameScreen.destroy({children: true})
        app.stage.addChild(menu)
    })
})

