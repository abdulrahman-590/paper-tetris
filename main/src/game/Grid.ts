import { Assets, Container, Graphics, Sprite } from "pixi.js";
import { ASSETS } from "../config/assets";
import type { Tetromino } from "./Tetromino";
import { animateLineClear, createBlockSprite } from "../utils/Util";
import { SOUND_MANAGER } from "../main";


export class Grid extends Container {

  readonly GRID_COL: number = 10;
  readonly GRID_ROW: number = 20;
  CELL_SIZE: number = 0;
  gridArray: (Container | 0)[][] = [];
  ghostContainer: Container = new Container();

  constructor(gridwidth: number, gridHeight: number) {
    super();
    this.width = gridwidth;
    this.height = gridHeight;


    let gridSprite = new Sprite(Assets.get(ASSETS.GRID))
    gridSprite.height = gridHeight;
    gridSprite.width = gridwidth;
    this.addChild(gridSprite)

    this.CELL_SIZE = gridwidth / this.GRID_COL;

    this.initGridArray()


  }

  initGridArray() {
    this.gridArray = []
    for (let i = 0; i < this.GRID_ROW; i++) {
      this.gridArray.push(Array(this.GRID_COL).fill(0))
    }
  }

  async clearFulllRows() {
    let blocksToClear: { view: Container; col: number }[] = []

    for (let row = 19; row >= 0; row--) {

      let isFull = this.gridArray[row].every(cell => cell !== 0)

      if (isFull) {
        for (let col = 0; col < 10; col++) {
          let view = this.gridArray[row][col]
          if (view !== 0) {
            blocksToClear.push({ view: view, col: col })
          }
        }
        this.gridArray.splice(row, 1)
        this.gridArray.unshift(Array(this.GRID_COL).fill(0))
        row++
      }
    }

    if (blocksToClear.length > 0) {
      SOUND_MANAGER.playClearEffect()
      await animateLineClear(blocksToClear)
      this.removeChildren(1);

    }

    return blocksToClear.length / 10;


  }

  clearGhostPiece() {
    for (const child of this.ghostContainer.removeChildren()) {
      child.destroy();
    }
  }

  showGhostPiece(block: Tetromino) {
    this.clearGhostPiece();

    let ghostRow = block.row;
    while (block.canPlace(ghostRow + 1, block.col)) {
      ghostRow++;
    }

    // Hide ghost when the piece is already grounded at its landing spot
    if (ghostRow === block.row) return;

    for (let r = 0; r < block.shape.length; r++) {
      for (let c = 0; c < block.shape[r].length; c++) {
        if (block.shape[r][c] === 0) continue;

        const boardRow = ghostRow + r;
        const boardCol = block.col + c;
        if (boardRow < 0) continue;

        const x = boardCol * this.CELL_SIZE;
        const y = boardRow * this.CELL_SIZE;

        const ghostSprite = new Sprite(Assets.get(block.color));
        ghostSprite.width = this.CELL_SIZE;
        ghostSprite.height = this.CELL_SIZE;
        ghostSprite.alpha = 0.25;
        ghostSprite.position.set(x, y);

        const outline = new Graphics()
          .rect(x, y, this.CELL_SIZE, this.CELL_SIZE)
          .stroke({ width: 2, color: 0x1c1c1c, alpha: 0.55 });

        this.ghostContainer.addChild(ghostSprite, outline);
      }
    }

    // Ensure ghostContainer stays attached above the grid background
    this.addChild(this.ghostContainer);
  }



  async placeBlock(block: Tetromino) {
    this.clearGhostPiece()
    let shape = block.shape

    // X and Y on grid, not on on screen
    let blockX = block.col
    let blockY = block.row

    let shapeLen = shape.length

    for (let row = 0; row < shapeLen; row++) {
      for (let col = 0; col < shapeLen; col++) {
        if (shape[row][col] == 0) continue;

        // blockX and blockY only give coordinates of first block, so need to add to get the whole shape
        let boardCol = blockX + col;
        let boardRow = blockY + row;

        this.gridArray[boardRow][boardCol] = createBlockSprite(block.color, this.CELL_SIZE)

      }

    }
    let rowsCleared = await this.clearFulllRows()

    this.draw()
    return rowsCleared

  }

  draw() {
    for (let row = 0; row < 20; row++) {
      for (let col = 0; col < 10; col++) {
        const block = this.gridArray[row][col]
        if (block === 0) {
          continue
        }
        else {
          // gridArray stores container view isntead of 1s
          block.x = col * this.CELL_SIZE
          block.y = row * this.CELL_SIZE
          this.addChild(block)

        }

      }
    }
  }

  reset() {
    this.clearGhostPiece()
    this.initGridArray()
    if (this.children.length > 1) {
      this.removeChildren(1) //clearing all the blocks
    }

  }

  isOverlapping(current_block: Tetromino) {
    let overlapTemp = []
    for (let row = 0; row < current_block.shape.length; row++) {
      for (let col = 0; col < current_block.shape[0].length; col++) {

        if (current_block.shape[row][col] == 1) {
          overlapTemp.push([current_block.row + row, current_block.col + col])
        }
      }

    }

    // checking if overlaps
    for (let i = 0; i < overlapTemp.length; i++) {
      let overlappingRow = overlapTemp[i][0]
      let overlappingCol = overlapTemp[i][1]
      if (this.gridArray[overlappingRow][overlappingCol] !== 0) {
        return true
      }
    }

    return false
  }

  getCellSize() {
    return this.CELL_SIZE;
  }
}


