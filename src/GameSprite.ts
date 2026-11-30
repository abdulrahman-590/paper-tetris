import { Sprite, Texture } from "pixi.js";

export class GameSprite extends Sprite{  
    
    constructor(texture: Texture){
        super(texture)
    }

    setSize(w: number, h: number, in_layout_container: boolean = true) {
        if (in_layout_container) {
            this.scale.set(1, 1);
            this.layout = { width: w, height: h };
        } else {
            this.width = w;
            this.height = h;
        }
    }




}
