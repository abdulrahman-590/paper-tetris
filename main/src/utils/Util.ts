import { Assets, Container, Graphics, Sprite } from "pixi.js"
import { ASSETS } from "../config/assets"
import { Tetromino } from "../game/Tetromino"
import gsap from "gsap"

// Fisher–Yates shuffle
export function shuffle_blocks(){
  let I= new Tetromino([[0,0,0,0], [1,1,1,1], [0,0,0,0], [0,0,0,0]], ASSETS.L_BLUE_BLOCK)
  let O= new Tetromino([[1,1], [1,1]], ASSETS.YELLOW_BLOCK)
  let Z= new Tetromino([[1,1,0],[0,1,1], [0,0,0]], ASSETS.RED_BLOCK)
  let T= new Tetromino([[0,1,0],[1,1,1], [0,0,0]], ASSETS.PURPLE_BLOCK)
  let S= new Tetromino([[0,1,1],[1,1,0], [0,0,0]], ASSETS.GREEN_BLOCK)
  let L= new Tetromino([[0,0,1],[1,1,1], [0,0,0]], ASSETS.D_BLUE_BLOCK)
  let J= new Tetromino([[1,0,0],[1,1,1], [0,0,0]], ASSETS.ORANGE_BLOCK)
  let bag = [I, O, Z, J, T, S, L]

  let pointer = bag.length-1
  while(pointer > 0){
      let randomIndex = Math.floor(Math.random()*(pointer+1))
      //swap
      let temp = bag[pointer]
      bag[pointer] = bag[randomIndex]
      bag[randomIndex] = temp

      pointer -= 1
  }
  
  return bag
}

export function calculateScore(rowsCleared:number, currentScore:number){
  let basePoints = 0
  switch(rowsCleared){
    case 1:
      basePoints = 100
      break
    case 2:
      basePoints = 300
      break
    case 3:
      basePoints = 500
      break
    case 4:
      basePoints = 800
      break
  }
  return currentScore + basePoints
}

export function createBlockSprite(color:string, cellSize:number){
    const parentView = new Container();
    const blockSprite = new Sprite(Assets.get(color))
    const border = new Graphics();
    
    border.rect(0,0, cellSize, cellSize)
    border.stroke({width:2, color:0x000000})
    
    blockSprite.width = cellSize
    blockSprite.height = cellSize
    
    parentView.addChild(blockSprite)
    parentView.addChild(border)

    return parentView

}


export async function animateLineClear(
    cells: {view:Container, col:number}[]
){
    await gsap.to(cells.map(cell => cell.view), {
        alpha:0,
        scaleX:0.1,
        scaleY:0.1,
        duration:0.2,
        delay: (i) => cells[i].col * 0.02,
        ease: "power2.in",
    })

}

