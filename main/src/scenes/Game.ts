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
import {
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  PORTRAIT_HEIGHT,
  PORTRAIT_WIDTH,
  fitToScreen,
  isPortraitScreen,
} from "../utils/Responsive";
import { TouchControls } from "../ui/TouchControls";

type GameState = "PLAYING" | "ANIMATING" | "GAME_OVER" | "PAUSED";

export class Game extends Container {
  WINDOW_WIDTH: number;
  WINDOW_HEIGHT: number;
  private background!: Sprite;
  private gameContent!: Container;
  private leftColumn!: LayoutContainer;
  private rightColumn!: Container;
  private portraitHud!: Container;
  private scoreView!: GameSprite;
  private buttonsContainer!: LayoutContainer;
  private touchControls!: TouchControls;
  private isPortraitMode: boolean = false;
  private _resizeListener?: () => void;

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
  held_piece: { shape: number[][]; color: string } | null = null;
  hold_preview?: Tetromino;
  canHold: boolean = true;
  scoreText!: Text
  next_view!: Container
  hold_view!: Container
  pauseButton!: HoverScaleButton
  settingsButton!: HoverScaleButton
  pauseOverlay!: Graphics
  gameOverModal!: GameOverModal
  isBlinking: boolean
  hardDropped: boolean = false


  constructor() {
    super()
    this.WINDOW_WIDTH = DESIGN_WIDTH
    this.WINDOW_HEIGHT = DESIGN_HEIGHT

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
    this.resize()
    this._resizeListener = () => this.resize()
    window.addEventListener("resize", this._resizeListener)

    this.isBlinking = false
  }

  resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    this.background.width = w
    this.background.height = h

    const portrait = isPortraitScreen(w, h)
    if (portrait !== this.isPortraitMode) {
      this.isPortraitMode = portrait
      this.applyOrientationLayout(portrait)
    }

    if (portrait) {
      fitToScreen(this.gameContent, w, h, PORTRAIT_WIDTH, PORTRAIT_HEIGHT)
    } else {
      fitToScreen(this.gameContent, w, h, DESIGN_WIDTH, DESIGN_HEIGHT)
    }
  }

  private applyOrientationLayout(portrait: boolean) {
    if (portrait) {
      this.grid.x = (PORTRAIT_WIDTH - this.grid.width) / 2
      this.grid.y = 140

      this.leftColumn.visible = false
      this.rightColumn.visible = false
      this.portraitHud.visible = true
      this.touchControls.visible = true

      // Reparent HUD elements cleanly into top bar for portrait phones
      this.scoreView.scale.set(0.68)
      this.scoreView.position.set(14, 32)

      this.next_view.scale.set(0.46)
      this.next_view.position.set(170, 22)

      this.hold_view.scale.set(0.46)
      this.hold_view.position.set(288, 28)

      this.buttonsContainer.scale.set(0.68)
      this.buttonsContainer.position.set(394, 38)

      this.portraitHud.addChild(this.scoreView, this.next_view, this.hold_view, this.buttonsContainer)
    } else {
      this.grid.x = (DESIGN_WIDTH - this.grid.width) / 2
      this.grid.y = (DESIGN_HEIGHT - this.grid.height) / 2

      this.portraitHud.visible = false
      this.touchControls.visible = false
      this.leftColumn.visible = true
      this.rightColumn.visible = true

      // Restore desktop HUD layout (HOLD on top, NEXT below)
      this.scoreView.scale.set(1)
      this.scoreView.setSize(210, 110)
      this.hold_view.scale.set(1)
      this.hold_view.position.set(20, 0)
      this.next_view.scale.set(1)
      this.next_view.position.set(0, 180)
      this.buttonsContainer.scale.set(1)
      this.buttonsContainer.position.set(0, 0)

      this.leftColumn.addChild(this.scoreView, this.buttonsContainer)
      this.rightColumn.addChild(this.hold_view, this.next_view)
      this.leftColumn.x = (this.grid.x - 300) - 30
      this.leftColumn.y = this.grid.y + 60
      this.rightColumn.x = this.grid.x + this.grid.width + 20
      this.rightColumn.y = this.grid.y + 60
    }

    // Keep pause overlay and active falling piece aligned to the grid
    this.pauseOverlay.position.set(this.grid.x, this.grid.y)
    if (this.current_block) {
      this.current_block.x = this.grid.x + (this.current_block.col * this.cellSize) + (1.5 * this.cellSize)
      this.current_block.y = this.grid.y + (this.current_block.row * this.cellSize) + (1.5 * this.cellSize)
    }
  }

  initGame() {
    if (this.current_block) {
      this.gameContent.removeChild(this.current_block)
    }
    this.removeChild(this.gameOverModal)
    this.grid.reset()
    this.updateScore(0)
    this.elapsed = 0
    this.groundedInterval = 0
    this.held_piece = null
    this.canHold = true
    this.updateHoldView()
    this.bag = shuffle_blocks()
    this.spawn_block()

  }

  updateScore(newScore: number) {
    SCORE_MANAGER.setCurrentScore(newScore)
    this.scoreText.text = newScore
  }

  async gameOver() {
    this.gameState = "GAME_OVER"
    this.grid.clearGhostPiece()
    if(SCORE_MANAGER.getCurrentScore() > SCORE_MANAGER.getHighestScore()){
      SCORE_MANAGER.setHighestScore(SCORE_MANAGER.getCurrentScore())
    }
    this.gameOverModal.setScore(SCORE_MANAGER.getCurrentScore())
    this.gameOverModal.setHighestScore(SCORE_MANAGER.getHighestScore())
    
    this.addChild(this.gameOverModal)
  }

  moveLeft() {
    if (this.gameState !== "PLAYING") return
    SOUND_MANAGER.playMoveEffect()
    this.current_block.move_left()
    this.grid.showGhostPiece(this.current_block)
  }

  moveRight() {
    if (this.gameState !== "PLAYING") return
    SOUND_MANAGER.playMoveEffect()
    this.current_block.move_right()
    this.grid.showGhostPiece(this.current_block)
  }

  rotatePiece() {
    if (this.gameState !== "PLAYING") return
    SOUND_MANAGER.playRotateEffect()
    this.current_block.rotate()
    this.grid.showGhostPiece(this.current_block)
  }

  softDrop() {
    if (this.gameState !== "PLAYING") return
    SOUND_MANAGER.playMoveEffect()
    let moved = this.current_block.move_down(); //returns 1 if moved, else 0
    if (moved) {
      this.elapsed = 0
      this.updateScore(SCORE_MANAGER.getCurrentScore() + moved)
      this.grid.showGhostPiece(this.current_block)
    }
  }

  hardDrop() {
    if (this.gameState !== "PLAYING") return
    let baseScore = 0
    while (this.current_block.move_down() == 1) {
      baseScore += 2
    }
    this.hardDropped = true
    this.grid.clearGhostPiece()
    SOUND_MANAGER.playDropEffect()
    this.updateScore(SCORE_MANAGER.getCurrentScore() + baseScore)
  }

  holdPiece() {
    if (this.gameState !== "PLAYING" || !this.canHold || !this.current_block) return

    SOUND_MANAGER.playButtonEffect()
    this.current_block.stopBlinking()
    this.isBlinking = false
    this.elapsed = 0
    this.groundedInterval = 0
    this.hardDropped = false

    const toHold = {
      shape: this.current_block.initialShape.map(r => [...r]),
      color: this.current_block.color,
    }

    this.gameContent.removeChild(this.current_block)
    this.current_block.destroy()
    this.grid.clearGhostPiece()

    const previousHeld = this.held_piece
    this.held_piece = toHold
    this.canHold = false
    this.updateHoldView()

    if (previousHeld) {
      this.current_block = new Tetromino(previousHeld.shape, previousHeld.color)
      if (this.grid.isOverlapping(this.current_block)) {
        this.gameOver()
        return
      }
      this.current_block.x = this.grid.x + (this.current_block.col * this.cellSize) + (1.5 * this.cellSize)
      this.current_block.y = this.grid.y + (1.5 * this.cellSize)
      this.gameContent.addChild(this.current_block)
      this.grid.showGhostPiece(this.current_block)
    } else {
      if (this.bag.length <= 1) {
        this.bag.push(...shuffle_blocks())
      }
      this.spawn_block()
    }
  }

  private updateHoldView() {
    if (!this.hold_view) return
    if (this.hold_preview) {
      this.hold_view.removeChild(this.hold_preview)
      this.hold_preview.destroy()
      this.hold_preview = undefined
    }

    if (!this.held_piece) return

    const preview = new Tetromino(this.held_piece.shape, this.held_piece.color)
    preview.pivot.set(0, 0)
    preview.scale.set(0.82)
    const bounds = preview.getLocalBounds()
    const cardW = 180
    const cardH = 155
    const scaledW = bounds.width * preview.scale.x
    const scaledH = bounds.height * preview.scale.y
    const centeredX = (cardW - scaledW) / 2 - bounds.minX * preview.scale.x
    const centeredY = (cardH - scaledH) / 2 - bounds.minY * preview.scale.y + 12
    preview.position.set(centeredX, centeredY)
    this.hold_preview = preview
    this.hold_view.addChild(preview)
  }

  handleKeys() {
    this.keyListener = async (event: KeyboardEvent) => {
      if (this.gameState == "PLAYING") {
        switch (event.key) {
          case "ArrowLeft":
            this.moveLeft()
            break;
          case "ArrowRight":
            this.moveRight()
            break;
          case "ArrowUp":
            this.rotatePiece()
            break;
          case "ArrowDown":
            this.softDrop()
            break;
          case " ":
            this.hardDrop()
            break;
          case "c":
          case "C":
          case "Shift":
            this.holdPiece()
            break;

          // FOR DEBUG ONLY!!!
          case "x":
            this.grid.draw();
            break;
        }
      }
    }
    window.addEventListener("keydown", this.keyListener)
  }

  private setupTouchGestures() {
    this.grid.eventMode = "static"
    let startX = 0
    let startY = 0
    let lastX = 0
    let lastY = 0
    let startTime = 0
    let movedHoriz = false
    let movedDown = false
    let dragging = false

    this.grid.on("pointerdown", (e) => {
      if (this.gameState !== "PLAYING") return
      dragging = true
      startX = lastX = e.global.x
      startY = lastY = e.global.y
      startTime = performance.now()
      movedHoriz = false
      movedDown = false
    })

    this.grid.on("pointermove", (e) => {
      if (!dragging || this.gameState !== "PLAYING") return
      const dx = e.global.x - lastX
      const dy = e.global.y - lastY
      const step = Math.max(22, this.cellSize * this.gameContent.scale.x * 0.9)

      if (Math.abs(dx) >= step) {
        const steps = Math.trunc(dx / step)
        for (let i = 0; i < Math.abs(steps); i++) {
          if (steps > 0) this.moveRight()
          else this.moveLeft()
        }
        lastX += steps * step
        movedHoriz = true
      }

      if (dy >= step) {
        const steps = Math.trunc(dy / step)
        for (let i = 0; i < steps; i++) {
          this.softDrop()
        }
        lastY += steps * step
        movedDown = true
      }
    })

    const endGesture = (e: any) => {
      if (!dragging) return
      dragging = false
      if (this.gameState !== "PLAYING") return

      const totalDx = e.global.x - startX
      const totalDy = e.global.y - startY
      const dt = performance.now() - startTime

      // Fast downward flick -> hard drop
      if (!movedHoriz && totalDy > 70 && dt < 200) {
        this.hardDrop()
      } else if (!movedHoriz && !movedDown && Math.hypot(totalDx, totalDy) < 16 && dt < 240) {
        // Quick tap on grid -> rotate
        this.rotatePiece()
      }
    }

    this.grid.on("pointerup", endGesture)
    this.grid.on("pointerupoutside", () => { dragging = false })
    this.grid.on("pointercancel", () => { dragging = false })
  }


  async handlePause() {
    const pauseTexture = ASSETS.PAUSE_BTN
    const playTexture = ASSETS.PLAY_BTN

    if (this.gameState == "PLAYING") {
      SOUND_MANAGER.stopMusic()
      this.gameState = "PAUSED"
      this.pauseButton.texture = Assets.get(playTexture)
      this.pauseOverlay.zIndex = 10
      this.gameContent.addChild(this.pauseOverlay)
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
      this.gameContent.removeChild(this.pauseOverlay)
    }


  }


  private createHoldView(): Container {
    const view = new Container()
    const w = 180
    const h = 155

    // Hand-drawn paper note card matching the NEXT card style
    const card = new Graphics()
      .roundRect(8, 22, w - 16, h - 26, 8)
      .fill({ color: 0xfdfcf8 })
      .stroke({ color: 0x1c1c1c, width: 3 })

    // Pastel pink tape banner at the top
    const tape = new Graphics()
      .roundRect(w / 2 - 48, 6, 96, 30, 4)
      .fill({ color: 0xf4b6c2 })
      .stroke({ color: 0x1c1c1c, width: 2.5 })

    const label = new Text({
      text: "HOLD",
      style: {
        fontFamily: "Comic Sans MS, Chalkboard SE, Arial, sans-serif",
        fontSize: 19,
        fontWeight: "bold",
        fill: "#1c1c1c",
        letterSpacing: 1,
      },
    })
    label.anchor.set(0.5)
    label.position.set(w / 2, 21)

    view.addChild(card, tape, label)
    ;(view as any).layout = { width: w, height: h }

    // Tappable / clickable directly to hold or swap piece (great for phones too)
    view.eventMode = "static"
    view.cursor = "pointer"
    view.on("pointerdown", () => this.holdPiece())

    return view
  }

  loadSprite(name: string) {
    return new GameSprite(Assets.get(name));
  }

  render() {
    // UI Components
    this.background = this.loadSprite(ASSETS.GAME_BG)
    this.background.width = window.innerWidth
    this.background.height = window.innerHeight

    this.gameContent = new Container()
    this.gameContent.sortableChildren = true
    this.next_view = new Container()
    const next_view_bg = this.loadSprite(ASSETS.NEXT)
    next_view_bg.setSize(220, 200, false)
    this.next_view.addChild(next_view_bg)

    this.hold_view = this.createHoldView()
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
    this.leftColumn = left_column

    const right_column = new Container();
    right_column.x = grid_r_edge + 20
    right_column.y = this.grid.y + 60
    this.rightColumn = right_column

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
    this.buttonsContainer = buttons


    this.settingsButton = new HoverScaleButton(this.loadSprite(ASSETS.SETTINGS_BTN), () => {
      this.emit("settings")
    })


    const score_view = this.loadSprite(ASSETS.SCORE)
    const scoreWidth = 210
    const scoreHeight = 110
    score_view.setSize(scoreWidth, scoreHeight)
    this.scoreView = score_view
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

    this.hold_view.position.set(20, 0)
    this.next_view.position.set(0, 180)
    left_column.addChild(tetris_logo, score_view, buttons)
    right_column.addChild(this.hold_view, this.next_view)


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


    this.portraitHud = new Container()
    this.portraitHud.visible = false

    this.touchControls = new TouchControls({
      onLeft: () => this.moveLeft(),
      onRight: () => this.moveRight(),
      onDown: () => this.softDrop(),
      onRotate: () => this.rotatePiece(),
      onHardDrop: () => this.hardDrop(),
    })
    this.touchControls.position.set(0, 800)
    this.touchControls.visible = false

    buttons.addChild(this.pauseButton, this.settingsButton)
    this.addChild(this.background)
    this.addChild(this.gameContent)
    this.gameContent.addChild(this.grid)
    this.gameContent.addChild(left_column)
    this.gameContent.addChild(right_column)
    this.gameContent.addChild(this.portraitHud)
    this.gameContent.addChild(this.touchControls)
    this.sortableChildren = true

    this.setupTouchGestures()



  }


  spawn_block() {
    this.current_block = this.bag[0]

    if (this.grid.isOverlapping(this.current_block)) {
      this.gameOver()
      return
    }

    this.current_block.x = this.grid.x + (this.current_block.col * this.cellSize) + (1.5 * this.cellSize)
    this.current_block.y = this.grid.y + (1.5 * this.cellSize)

    this.gameContent.addChild(this.current_block)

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

    this.gameContent.addChild(this.current_block)
    this.grid.showGhostPiece(this.current_block)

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
      this.grid.showGhostPiece(this.current_block)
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
        this.gameContent.removeChild(this.current_block)
        this.current_block.destroy()

        this.gameState = "PLAYING"
        this.canHold = true
        this.updateHoldView()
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

  destroy(options?: any) {
    if (this.keyListener) {
      window.removeEventListener("keydown", this.keyListener)
    }
    if (this._resizeListener) {
      window.removeEventListener("resize", this._resizeListener)
    }
    super.destroy(options)
  }
}


