import { LayoutContainer } from "@pixi/layout/components";
import "@pixi/layout";
import { Application, Assets, Container, Graphics, Sprite, Text } from "pixi.js";
import { GameSprite } from "./GameSprite";
import { ASSETS, load_assets } from "./assets";
import { Tetromino } from "./Tetromino";
import { Grid } from "./Grid";
import { calculateScore, createBlockSprite, shuffle_blocks } from "./Util";
import { HoverScaleButton } from "./HoverScaleButton";
import gsap from "gsap";
import { GameOverModal } from "./GameOverModal";

type GameState = "PLAYING" | "ANIMATING" | "GAME_OVER" | "PAUSED";
type SpeakerState = "ON" | "OFF";

export class Game extends Container{
  WINDOW_WIDTH: number;
  WINDOW_HEIGHT: number;
  
  bag:Tetromino[] //this is a queue
  score:number;
  elapsed:number;
  delay:number;
  speakerState: SpeakerState
  gameState: GameState
  grid: Grid
  cellSize: number
  keyListener: (event: KeyboardEvent) => void

  current_block:Tetromino;
  next_block:Tetromino;
  scoreText: Text
  next_view: Container
  pauseButton: HoverScaleButton
  pauseOverlay: Graphics
  gameOverModal: GameOverModal


  constructor(){
    super()
    this.WINDOW_HEIGHT = window.innerHeight
    this.WINDOW_WIDTH = window.innerWidth
    
    this.width = this.WINDOW_WIDTH
    this.height = this.WINDOW_WIDTH

    this.speakerState = "ON"
    this.gameState = "PLAYING"

    let gridHeight = this.WINDOW_HEIGHT*0.90
    let gridWidth = gridHeight/2
    this.grid = new Grid(gridWidth, gridHeight)

    this.grid.x = (this.WINDOW_WIDTH - this.grid.width)/2
    this.grid.y = (this.WINDOW_HEIGHT - this.grid.height)/2

    this.cellSize = this.grid.getCellSize()
    Tetromino.setCellSize(this.cellSize);
    Tetromino.setGrid(this.grid)


    this.render()
    this.initGame()
    
    
  }
  
  loadSprite(name){
    return new GameSprite(Assets.get(name));
  }
  
  updateScore(newScore){
      this.score = newScore
      this.scoreText.text = this.score
      
  }

  handleKeys(){
    this.keyListener = async (event: KeyboardEvent) => {
      if(this.gameState == "PLAYING"){
        switch(event.key){
          case "ArrowLeft":
            this.current_block.move_left()
            break;
          case "ArrowRight":
            this.current_block.move_right()
            break;
          case "ArrowUp":
            this.current_block.rotate()
            break;
          case "ArrowDown":
            let moved = this.current_block.move_down(); //returns 1 if moved, else 0
            this.updateScore(this.score+moved)
            break;
          case " ":
            this.current_block.hard_drop();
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
  
  initGame(){
    this.removeChild(this.current_block)
    this.removeChild(this.gameOverModal)
    this.grid.reset()
    this.updateScore(0)
    this.elapsed = 0
    this.delay = 0
    this.bag = shuffle_blocks()
    this.spawn_block()
  
  }
  
  spawn_block(){
    this.current_block = this.bag[0]

    if(this.grid.isOverlapping(this.current_block)){
      this.gameOver()
      return
    }

    this.current_block.x = this.grid.x + (this.current_block.col*this.cellSize)+(1.5 * this.cellSize)
    this.current_block.y = this.grid.y + (1.5 * this.cellSize)
    
    this.addChild(this.current_block)
    
    this.bag.splice(0,1)

    if(this.next_block){
      this.next_view.removeChild(this.next_block)
    }
    
    this.next_block = new Tetromino(this.bag[0].shape, this.bag[0].color)
    this.next_block.pivot.set(0,0)
    const bounds = this.next_block.getLocalBounds();
    const centeredX= (this.next_view.width - bounds.width)/2 - bounds.minX;
    const centeredY = (this.next_view.height - bounds.height)/2 - bounds.minY + 15;
    this.next_block.position.set(centeredX, centeredY)
    this.next_view.addChild(this.next_block)
    
    this.addChild(this.current_block)
  
  }

  async pauseGame(){
    const pauseTexture = ASSETS.PAUSE_BTN
    const playTexture = ASSETS.PLAY_BTN
    
    if(this.gameState == "PLAYING"){
      this.gameState = "PAUSED"
      this.pauseButton.texture = Assets.get(playTexture)
      this.pauseOverlay.zIndex = 10
      this.addChild(this.pauseOverlay)
      await gsap.to(this.pauseOverlay, {
        alpha:1,
        duration:0.2,
        delay: 0.02,
        ease: "power2.out",
      })
    }
    else if(this.gameState == "PAUSED"){
      this.gameState = "PLAYING"
      this.pauseButton.texture = Assets.get(pauseTexture)
      await gsap.to(this.pauseOverlay, {
        alpha:0,
        duration:0.2,
        delay: 0.02,
        ease: "power2.in",
      })
      this.removeChild(this.pauseOverlay)
    }


  }

  async gameOver(){
    this.gameState = "GAME_OVER"
    this.addChild(this.gameOverModal)
  }

  render(){
    // UI Components
    const background : Sprite = this.loadSprite(ASSETS.GAME_BG)
    background.width = this.WINDOW_WIDTH
    background.height = this.WINDOW_HEIGHT
    this.next_view = new Container()
    const next_view_bg = this.loadSprite(ASSETS.NEXT)
    next_view_bg.setSize(220, 200, false)
    this.next_view.addChild(next_view_bg)
    this.gameOverModal = new GameOverModal(()=>{this.initGame(); this.gameState="PLAYING";}, ()=>{this.emit("menu")})
    this.gameOverModal.zIndex = 100

    let gap = 30
    const grid_l_edge = this.grid.x;
    const grid_r_edge = this.grid.x + this.grid.width;

    const left_column = new LayoutContainer();
    left_column.layout = {
      flexDirection: "column",
      alignItems: "center",
      justifyContent:"flex-start",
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
      justifyContent:"flex-start",
      gap: gap,
    };

    const speakerOnTexture = ASSETS.SPEAKER
    const speakerOffTexture = ASSETS.SPEAKER_OFF

    const speakerSprite = this.loadSprite(ASSETS.SPEAKER)
    speakerSprite.setSize(75, 75)
    const speakerBtn = new HoverScaleButton(speakerSprite, () => {
      this.speakerState = this.speakerState == "ON" ? "OFF" : "ON"
      speakerBtn.texture = this.speakerState == "ON" ? Assets.get(speakerOnTexture) : Assets.get(speakerOffTexture)
    })
   
    
    const score_view = this.loadSprite(ASSETS.SCORE)
    const scoreWidth = 210
    const scoreHeight = 110
    score_view.setSize(scoreWidth, scoreHeight)
    this.scoreText = new Text({text: "0", style:{
      fontFamily: "Arial",
      fontSize: 85,
      fontWeight: "bold",
      fill:"#000000"
    }})
    this.scoreText.anchor.set(0.5)
    this.scoreText.position.set(score_view.texture.width / 2, score_view.texture.height * 0.65)
    score_view.addChild(this.scoreText)

    left_column.addChild(tetris_logo, score_view, buttons)
    right_column.addChild(this.next_view)


    const pauseSprite = this.loadSprite(ASSETS.PAUSE_BTN)
    pauseSprite.setSize(75, 75)
    this.pauseButton = new HoverScaleButton(pauseSprite, async () => {this.pauseGame()})

    this.pauseOverlay = new Graphics()
    this.pauseOverlay.position.set(this.grid.x, this.grid.y)
    // note
    this.pauseOverlay.rect(0,0, this.grid.width, this.grid.height)
    this.pauseOverlay.fill({color:0x000000, alpha:0.6})
    this.pauseOverlay.alpha = 0
    this.pauseOverlay.eventMode = "static"
    const pauseText = new Text({text:"Paused", style:{fill:0xffffff}})
    pauseText.position.set((this.grid.width-pauseText.width)/2, (this.grid.height-pauseText.height)/2)
    
    const homeButton = new HoverScaleButton(this.loadSprite(ASSETS.HOME), async () => {this.emit("menu")})
    homeButton.position.set(pauseText.x-30, pauseText.y+50)
    const restartButton = new HoverScaleButton(this.loadSprite(ASSETS.RESET), async () => {this.initGame(); this.pauseGame()})
    restartButton.position.set(pauseText.x+50, pauseText.y+50)

    this.pauseOverlay.addChild(homeButton)
    this.pauseOverlay.addChild(restartButton)
    this.pauseOverlay.addChild(pauseText)
    

    buttons.addChild(this.pauseButton, speakerBtn)
    this.addChild(background)
    this.addChild(this.grid)
    this.addChild(left_column)
    this.addChild(right_column)
    this.sortableChildren = true



  }
  

  async gameLoop(ticker){
    if(this.gameState != "PLAYING") return

    this.elapsed += ticker.deltaMS

    // gravity
    if(this.elapsed >= 1000){
      this.current_block.move_down()
      this.elapsed -= 1000
    }

    // Run when the block is placed
    if(this.current_block.canPlace(this.current_block.row+1, this.current_block.col) == false){
      if(this.bag.length == 1){
        this.bag.push(...shuffle_blocks())
      }
      
      this.delay += ticker.deltaMS
      if(this.delay >= 1000){
        this.gameState ="ANIMATING"
        let rowsCleared = await this.grid.placeBlock(this.current_block)
        this.score = calculateScore(rowsCleared, this.score)
        this.updateScore(this.score)
        this.removeChild(this.current_block)
        this.current_block.destroy()
        this.gameState = "PLAYING"

        this.spawn_block()
        this.delay = 0
        this.elapsed = 0
        
      }
    }
  }








}


