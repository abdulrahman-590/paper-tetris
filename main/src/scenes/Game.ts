import { LayoutContainer } from "@pixi/layout/components";
import "@pixi/layout";
import { Assets, Container, Graphics, Sprite, Text, Ticker } from "pixi.js";
import { GameSprite } from "../ui/GameSprite";
import { ASSETS} from "../config/assets";
import { Tetromino } from "../game/Tetromino";
import { Grid } from "../game/Grid";
import { calculateScore, shuffle_blocks } from "../utils/Util";
import { HoverScaleButton } from "../ui/HoverScaleButton";
import gsap from "gsap";
import { GameOverModal } from "../ui/GameOverModal";
import { SCORE_MANAGER, SOUND_MANAGER } from "../main";

type GameState = "PLAYING" | "ANIMATING" | "GAME_OVER" | "PAUSED";

export class Game extends Container {
  WINDOW_WIDTH: number;
  WINDOW_HEIGHT: number;

  bag: Tetromino[] = [] //this is a queue
  baseGravity: number
  gravityInterval: number
  lockDelay: number = 500
  elapsed: number = 0;
  groundedInterval: number = 0;
  gameState: GameState
  grid: Grid
  cellSize: number
  keyListener?: (event: KeyboardEvent) => void

  current_block!: Tetromino;
  next_block!: Tetromino;
  scoreText!: Text
  next_view!: Container
  pauseButton!: HoverScaleButton
  settingsButton!: HoverScaleButton
  pauseOverlay!: Graphics
  gameOverModal!: GameOverModal
  isBlinking: boolean
  hardDropped: boolean = false


  constructor() {
    super()
    this.WINDOW_HEIGHT = window.innerHeight
    this.WINDOW_WIDTH = window.innerWidth

    this.width = this.WINDOW_WIDTH
    this.height = this.WINDOW_WIDTH

    this.gameState = "PLAYING"
    this.baseGravity = 600
    this.gravityInterval = this.baseGravity
    this.lockDelay = 500

    let gridHeight = this.WINDOW_HEIGHT * 0.90
    let gridWidth = gridHeight / 2
    this.grid = new Grid(gridWidth, gridHeight)

    this.grid.x = (this.WINDOW_WIDTH - this.grid.width) / 2
    this.grid.y = (this.WINDOW_HEIGHT - this.grid.height) / 2

    this.cellSize = this.grid.getCellSize()
    Tetromino.setCellSize(this.cellSize);
    Tetromino.setGrid(this.grid)




    this.render()
    this.initGame()

    this.isBlinking = false


  }

  initGame() {
    this.removeChild(this.current_block)
    this.removeChild(this.gameOverModal)
    this.grid.reset()
    this.updateScore(0)
    this.elapsed = 0
    this.groundedInterval = 0
    this.bag = shuffle_blocks()
    this.spawn_block()

  }

  updateScore(newScore: number) {
    SCORE_MANAGER.setCurrentScore(newScore)
    this.scoreText.text = newScore
  }

  async gameOver() {
    this.gameState = "GAME_OVER"
    if(SCORE_MANAGER.getCurrentScore() > SCORE_MANAGER.getHighestScore()){
      SCORE_MANAGER.setHighestScore(SCORE_MANAGER.getCurrentScore())
    }
    this.gameOverModal.setScore(SCORE_MANAGER.getCurrentScore())
    this.gameOverModal.setHighestScore(SCORE_MANAGER.getHighestScore())
    
    this.addChild(this.gameOverModal)
  }

  handleKeys() {
    this.keyListener = async (event: KeyboardEvent) => {
      if (this.gameState == "PLAYING") {
        switch (event.key) {
          case "ArrowLeft":
            SOUND_MANAGER.playMoveEffect()
            this.current_block.move_left()
            break;
          case "ArrowRight":
            SOUND_MANAGER.playMoveEffect()
            this.current_block.move_right()
            break;
          case "ArrowUp":
            SOUND_MANAGER.playRotateEffect()
            this.current_block.rotate()
            break;
          case "ArrowDown":
            SOUND_MANAGER.playMoveEffect()
            let moved = this.current_block.move_down(); //returns 1 if moved, else 0
            if (moved) {
              this.elapsed = 0
              this.updateScore(SCORE_MANAGER.getCurrentScore() + moved)
            }

            break;
          case " ":
            let baseScore = 0
            while (this.current_block.move_down() == 1) {
              baseScore += 2
            }
            this.hardDropped = true
            SOUND_MANAGER.playDropEffect()
            this.updateScore(SCORE_MANAGER.getCurrentScore() + baseScore)
            break;

          // FOR DEBUG ONLY!!!
          case "c":
            await this.grid.clearFulllRows();
            break;

          case "x":
            this.grid.draw();
            break;
        }
      }
    }
    window.addEventListener("keydown", this.keyListener)
  }


  async handlePause() {
    const pauseTexture = ASSETS.PAUSE_BTN
    const playTexture = ASSETS.PLAY_BTN

    if (this.gameState == "PLAYING") {
      SOUND_MANAGER.stopMusic()
      this.gameState = "PAUSED"
      this.pauseButton.texture = Assets.get(playTexture)
      this.pauseOverlay.zIndex = 10
      this.addChild(this.pauseOverlay)
      await gsap.to(this.pauseOverlay, {
        alpha: 1,
        duration: 0.2,
        delay: 0.02,
        ease: "power2.out",
      })
    }
    else if (this.gameState == "PAUSED") {
      if (SOUND_MANAGER.musicOn) SOUND_MANAGER.resumeMusic()
      this.gameState = "PLAYING"
      this.pauseButton.texture = Assets.get(pauseTexture)
      await gsap.to(this.pauseOverlay, {
        alpha: 0,
        duration: 0.2,
        delay: 0.02,
        ease: "power2.in",
      })
      this.removeChild(this.pauseOverlay)
    }


  }


  loadSprite(name: string) {
    return new GameSprite(Assets.get(name));
  }

  render() {
    // UI Components
    const background: Sprite = this.loadSprite(ASSETS.GAME_BG)
    background.width = this.WINDOW_WIDTH
    background.height = this.WINDOW_HEIGHT
    this.next_view = new Container()
    const next_view_bg = this.loadSprite(ASSETS.NEXT)
    next_view_bg.setSize(220, 200, false)
    this.next_view.addChild(next_view_bg)
    this.gameOverModal = new GameOverModal(
      async () => {
        await this.gameOverModal.close()
        this.removeChild(this.gameOverModal)
        this.initGame()
        this.gameState = "PLAYING"
      },
      async () => {
        await this.gameOverModal.close()
        this.removeChild(this.gameOverModal)
        this.emit("menu")
      }
    )
    this.gameOverModal.zIndex = 100

    let gap = 30
    const grid_l_edge = this.grid.x;
    const grid_r_edge = this.grid.x + this.grid.width;

    const left_column = new LayoutContainer();
    left_column.layout = {
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "flex-start",
      gap: gap,
    };

    left_column.x = (grid_l_edge - 300) - 30
    left_column.y = this.grid.y + 60

    const right_column = new LayoutContainer();
    right_column.layout = {
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "flex-start",
      gap: gap,
    };

    right_column.x = grid_r_edge + 20
    right_column.y = this.grid.y + 60

    const tetris_logo = this.loadSprite(ASSETS.TETRIS_LOGO)
    tetris_logo.setSize(350, 117)


    const level_view = new Container()
    const level_view_bg = this.loadSprite(ASSETS.LEVEL)
    level_view_bg.setSize(210, 110)
    level_view.addChild(level_view_bg)

    const buttons = new LayoutContainer();
    buttons.layout = {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "flex-start",
      gap: gap,
    };


    this.settingsButton = new HoverScaleButton(this.loadSprite(ASSETS.SETTINGS_BTN), () => {
      this.emit("settings")
    })


    const score_view = this.loadSprite(ASSETS.SCORE)
    const scoreWidth = 210
    const scoreHeight = 110
    score_view.setSize(scoreWidth, scoreHeight)
    this.scoreText = new Text({
      text: "0", style: {
        fontFamily: "Arial",
        fontSize: 85,
        fontWeight: "bold",
        fill: "#000000"
      }
    })
    this.scoreText.anchor.set(0.5)
    this.scoreText.position.set(score_view.texture.width / 2, score_view.texture.height * 0.65)
    score_view.addChild(this.scoreText)

    left_column.addChild(tetris_logo, score_view, buttons)
    right_column.addChild(this.next_view)


    this.pauseButton = new HoverScaleButton(this.loadSprite(ASSETS.PAUSE_BTN), async () => { this.handlePause() })

    this.pauseOverlay = new Graphics()
    this.pauseOverlay.position.set(this.grid.x, this.grid.y)
    // note
    this.pauseOverlay.rect(0, 0, this.grid.width, this.grid.height)
    this.pauseOverlay.fill({ color: 0x000000, alpha: 0.6 })
    this.pauseOverlay.alpha = 0
    this.pauseOverlay.eventMode = "static"

    let pauseMidContainer = new Container()
    const btnGap = 24

    const pauseText = new Text({
      text: "Paused",
      style: { fontFamily: "Arial", fontSize: 36, fill: 0xffffff },
    })

    const homeButton = new HoverScaleButton(this.loadSprite(ASSETS.HOME), async () => { this.emit("menu") })
    const restartButton = new HoverScaleButton(this.loadSprite(ASSETS.RESET), async () => { this.initGame(); this.handlePause() })

    const rowWidth = homeButton.width + btnGap + restartButton.width
    const buttonsY = pauseText.height + 24

    pauseText.anchor.set(0.5, 0)
    pauseText.position.set(rowWidth / 2, 0)
    homeButton.position.set(0, buttonsY)
    restartButton.position.set(homeButton.width + btnGap, buttonsY)

    pauseMidContainer.addChild(pauseText, homeButton, restartButton)
    const totalHeight = buttonsY + homeButton.height
    pauseMidContainer.position.set(
      (this.grid.width - rowWidth) / 2,
      (this.grid.height - totalHeight) / 2
    )


    this.pauseOverlay.addChild(pauseMidContainer)


    buttons.addChild(this.pauseButton, this.settingsButton)
    this.addChild(background)
    this.addChild(this.grid)
    this.addChild(left_column)
    this.addChild(right_column)
    this.sortableChildren = true



  }


  spawn_block() {
    this.current_block = this.bag[0]

    if (this.grid.isOverlapping(this.current_block)) {
      this.gameOver()
      return
    }

    this.current_block.x = this.grid.x + (this.current_block.col * this.cellSize) + (1.5 * this.cellSize)
    this.current_block.y = this.grid.y + (1.5 * this.cellSize)

    this.addChild(this.current_block)

    this.bag.splice(0, 1)

    if (this.next_block) {
      this.next_view.removeChild(this.next_block)
    }

    this.next_block = new Tetromino(this.bag[0].shape, this.bag[0].color)
    this.next_block.pivot.set(0, 0)
    const bounds = this.next_block.getLocalBounds();
    const centeredX = (this.next_view.width - bounds.width) / 2 - bounds.minX;
    const centeredY = (this.next_view.height - bounds.height) / 2 - bounds.minY + 15;
    this.next_block.position.set(centeredX, centeredY)
    this.next_view.addChild(this.next_block)

    this.addChild(this.current_block)

  }

  increaseDifficulty(){
    const DIFFICULTY = 0.24 // difficulty increases as this number increases
    const POINTS_PER_LEVEL = 500 // level changes after this number

    const level = Math.floor(SCORE_MANAGER.getCurrentScore() / POINTS_PER_LEVEL)
    this.gravityInterval = Math.max(85, Math.floor(((1 - DIFFICULTY) ** level) * this.baseGravity))
    this.lockDelay = Math.max(300, 500 - level * 25)
  }



  async gameLoop(ticker: Ticker) {
    if (this.gameState != "PLAYING") return
    this.increaseDifficulty()

    this.elapsed += ticker.deltaMS

    // gravity
    if (this.elapsed >= this.gravityInterval) {
      this.current_block.move_down()
      this.elapsed -= this.gravityInterval
    }

    // Run when the block is placed
    if (this.current_block.canPlace(this.current_block.row + 1, this.current_block.col) == false) {
      if (this.bag.length == 1) {
        this.bag.push(...shuffle_blocks())
      }

      if (this.isBlinking == false) {
        this.current_block.blink()
        this.isBlinking = true
      }

      this.groundedInterval += ticker.deltaMS


      if (this.groundedInterval >= this.lockDelay || this.hardDropped) {
        this.gameState = "ANIMATING"
        let rowsCleared = await this.grid.placeBlock(this.current_block)
        SOUND_MANAGER.playPlaceEffect()
        let newScore = calculateScore(rowsCleared, SCORE_MANAGER.getCurrentScore())
        this.updateScore(newScore)
        this.removeChild(this.current_block)
        this.current_block.destroy()

        this.gameState = "PLAYING"
        this.spawn_block()
        this.groundedInterval = 0
        this.elapsed = 0
        this.hardDropped = false

      }

    }
    else if (this.isBlinking) {
      this.current_block.stopBlinking()
      this.isBlinking = false
    }
  }








}


