import {Assets, Container, Graphics, Sprite } from "pixi.js";
import type { Grid } from "./Grid";
import gsap from "gsap";

export class Tetromino extends Container{
    static cellSize: number;
    static grid: Grid;
    shape: number[][];
    initialShape: number[][];
    color: string; 
    col: number = 3
    row: number = 0
    blinkingAnim: gsap.core.Tween
    
    constructor(shape: number[][], color:string){
        super();
        this.initialShape = shape.map(row => [...row])
        this.shape = shape.map(row => [...row])
        this.color = color

        this.draw()

        this.pivot.set((3*Tetromino.cellSize)/2, (3*Tetromino.cellSize)/2)

        this.blinkingAnim = gsap.to(this, {
            alpha: 0.2,
            duration: 0.5,
            repeat: -1,
            yoyo: true,
            paused: true
        })
        
    }

    blink(){this.blinkingAnim.restart()}
    stopBlinking(){this.blinkingAnim.pause(0)}

    draw(){
        for(const child of this.removeChildren()){
            child.destroy()
        }
        
        for(let row = 0; row < this.shape.length; row++){
            for(let col = 0; col < this.shape[0].length; col++){
                if(this.shape[row][col] == 1){
                    let block = new Sprite(Assets.get(this.color))
                    block.width = Tetromino.cellSize;
                    block.height = Tetromino.cellSize;

                    const border = new Graphics();
                    border.rect(0,0, Tetromino.cellSize, Tetromino.cellSize)
                    border.stroke({width:2, color:0x000000})
                    

                    block.position.set((col * Tetromino.cellSize), (row * Tetromino.cellSize))
                    border.position.set((col * Tetromino.cellSize), (row * Tetromino.cellSize))

                    this.addChild(block)
                    this.addChild(border) 
                }
            }

        }

    }

    static setCellSize(size:number){
        this.cellSize = size;
    }

    static setGrid(grid: Grid){
        this.grid = grid
    }
    
    canPlace(nextRow: number, nextCol: number): boolean {
        const board = Tetromino.grid.gridArray;

        for (const [r, row] of this.shape.entries()) {
            for (const [c, value] of row.entries()) {
                if (value === 0) continue;

                const boardRow = nextRow + r;
                const boardCol = nextCol + c;

                if (boardCol < 0 || boardCol >= board[0].length) return false;
                if (boardRow >= board.length) return false;

                if (boardRow >= 0 && board[boardRow][boardCol] !== 0) {
                    return false;
                }


            }
        }

        return true;
    }

    rotate(){        
        let originalShape = this.shape.map(row => [...row])

        // Transposing the matrix (n-1)
        for(let row=0; row<this.shape.length-1; row++){
            // Starting from col 1 cuz first index is already transposed
            for(let col=row+1; col<this.shape[row].length; col++){
                let temp = this.shape[row][col]
                this.shape[row][col] = this.shape[col][row]
                this.shape[col][row] = temp
            
            }
        }

        //Reversing the matrix
        for(let row=0; row<this.shape.length; row++){
            // Starting from col 1 cuz first index is already transposed
            let start = 0
            let end = this.shape[row].length-1

            while(start<end){
                let temp = this.shape[row][start]
                this.shape[row][start] = this.shape[row][end]
                this.shape[row][end] = temp

                start++
                end--
            }

        }

        const kicks = [
            [0,0],  //normal
            [-1,0], //left
            [1,0],  //right
            [-2,0], //left by 2 (for I)
            [2,0],  //right by 2 (for I)
            [0,-1], //up
            [0,-2]  // up by 2 (for I)
        ]

        let success = false
        for(const [dCol, dRow] of kicks){
            if(this.canPlace(this.row+dRow, this.col+dCol)){
                this.col += dCol
                this.row += dRow
                this.x += dCol * Tetromino.cellSize
                this.y += dRow * Tetromino.cellSize
                success = true
                break
            }
        }

        //Speccial edge case of I: rotating when its stuck in a deep trench
        if(!success){
            this.shape = originalShape;
            return
        }
        this.draw()

    }

    move_down(){
        if(this.canPlace(this.row+1, this.col)){
            this.row +=1;
            this.y += (Tetromino.cellSize*1)
            return 1
        }
        return 0
        
    }
    
    move_left() {
        // All occupied cells fit
        if(this.canPlace(this.row, this.col-1)){
            this.col -=1;
            this.x -= Tetromino.cellSize;

        }
        
    }


    move_right(){
        
        if(this.canPlace(this.row, this.col+1)){
            this.col +=1;
            this.x += Tetromino.cellSize;

        }
    }



}



