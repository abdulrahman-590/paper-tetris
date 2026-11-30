import { LayoutContainer } from "@pixi/layout/components";
import { ASSETS } from "./assets";
import { Modal } from "./Modal";
import { Assets, Container, Graphics, Text } from "pixi.js";
import { GameSprite } from "./GameSprite";
import { HoverScaleButton } from "./HoverScaleButton";

export class GameOverModal extends Modal{
    score: string = "0"
    highestScore: string = "0"
    currScoreText: Text
    hScoreText: Text
    onReset?: () => void
    onHome?: () => void

    constructor(onReset?: () => void, onHome?: () => void){
        const modalWidth = 330
        const modalHeight = 400
        super(modalWidth, modalHeight)
        this.onReset = onReset
        this.onHome = onHome

        const parentView = new LayoutContainer()
        parentView.layout = {
            width: modalWidth,
            height: modalHeight,
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-evenly"
        }

        const gameOverBanner = new GameSprite(Assets.get(ASSETS.GAME_OVER))
        gameOverBanner.setSize(270, 150)


        const textStyle = {
            fontFamily: "Arial",
            fontSize: 22,
            fontWeight: "bold" as const,
            fill: "#1f1f1f"
        }
        
        const contentWidth = 250
        const scoreWrapper = new Container()
        const scoreContent = new Container()
        scoreContent.position.set((modalWidth - contentWidth) / 2, 0)

        // SCORE row
        const scoreLabel = new Text({ text: "SCORE", style: textStyle })
        scoreLabel.position.set(0, 0)

        this.currScoreText = new Text({ text: "0", style: textStyle })
        this.currScoreText.anchor.set(1, 0)
        this.currScoreText.position.set(contentWidth, 0)

        // Horizontal divider line
        const divider = new Graphics()
        divider.moveTo(0, 36)
        divider.lineTo(contentWidth, 36)
        divider.stroke({ width: 2, color: 0xd4d4d4 })

        // BEST row
        const bestLabel = new Text({ text: "BEST", style: textStyle })
        bestLabel.position.set(0, 48)

        this.hScoreText = new Text({ text: "0", style: textStyle })
        this.hScoreText.anchor.set(1, 0)
        this.hScoreText.position.set(contentWidth, 48)

        scoreContent.addChild(scoreLabel, this.currScoreText, divider, bestLabel, this.hScoreText)
        scoreWrapper.addChild(scoreContent)
        ;(scoreWrapper as any).layout = { width: modalWidth, height: 80 }

        // 3. Action Buttons (Reset & Home)
        const buttonView = new LayoutContainer()
        buttonView.layout = {
            width: modalWidth,
            height: 70,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 30
        }

        const resetSprite = new GameSprite(Assets.get(ASSETS.RESET))
        resetSprite.setSize(65, 65)
        const resetButton = new HoverScaleButton(resetSprite, () => {
            if (this.onReset) this.onReset()
        })

        const homeSprite = new GameSprite(Assets.get(ASSETS.HOME))
        homeSprite.setSize(65, 65)
        const homeButton = new HoverScaleButton(homeSprite, () => {
            if (this.onHome) this.onHome()
        })

        buttonView.addChild(resetButton, homeButton)

        parentView.addChild(gameOverBanner, scoreWrapper, buttonView)

        this.getChildAt(1).addChild(parentView)

    }

    setScore(score: string | number){
        const num = Number(score) || 0
        this.score = num.toString()
        this.currScoreText.text = num.toLocaleString()
    }

    setHighestScore(hScore: string | number){
        const num = Number(hScore) || 0
        this.highestScore = num.toString()
        this.hScoreText.text = num.toLocaleString()
    }
    
}