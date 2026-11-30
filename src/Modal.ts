import { Container, Graphics } from "pixi.js";

export class Modal extends Container{
    constructor(modalWidth: number, modalHeight: number){
        super()
        const darkOverlay = new Graphics()
        darkOverlay.rect(0,0, window.innerWidth, window.innerHeight)
        darkOverlay.fill({color:0x000000, alpha:0.6})
        darkOverlay.eventMode = "static"

        this.addChild(darkOverlay)

        const modalBg = new Graphics()
        modalBg.roundRect(0,0, modalWidth, modalHeight, 20)
        modalBg.fill(0xffffff)
        modalBg.x = (window.innerWidth-modalWidth)/2
        modalBg.y = (window.innerHeight-modalHeight)/2


        this.addChild(modalBg)

    }

}