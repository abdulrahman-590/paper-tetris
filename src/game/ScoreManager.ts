export class ScoreManager{
    currentScore: number
    highestScore: number
    private readonly highScoreKey: string

    constructor(){
        this.highScoreKey = "paper-tetris:high-score"
        this.currentScore = 0
        this.highestScore = Number(localStorage.getItem(this.highScoreKey)) || 0
    }


    setHighestScore(newScore: number){
        this.highestScore = newScore
        localStorage.setItem(this.highScoreKey, String(this.highestScore))
    }



    getHighestScore(){
        return this.highestScore
    }

    
    setCurrentScore(newScore: number){
        this.currentScore = newScore
    }
    getCurrentScore(){return this.currentScore}
}
