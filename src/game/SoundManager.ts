export class SoundManager{
    effectsOn: boolean
    musicOn: boolean

    music: HTMLAudioElement

    buttonEffect: HTMLAudioElement
    rotateEffect: HTMLAudioElement
    placeEffect: HTMLAudioElement
    clearEffect: HTMLAudioElement
    moveEffect: HTMLAudioElement
    dropEffect: HTMLAudioElement

    constructor(){
        this.effectsOn = true
        this.musicOn = true

        this.music = new Audio("/audio/mainTrack.mp3")
        this.music.loop = true
        this.music.volume = 0.4

        this.buttonEffect = new Audio("/audio/toggle_001.ogg")
        this.rotateEffect = new Audio("/audio/rotate.mp3")
        this.placeEffect = new Audio("/audio/drop.ogg")
        this.clearEffect = new Audio("/audio/clear.ogg")
        this.moveEffect = new Audio("/audio/move.wav")
        this.dropEffect = new Audio("/audio/hard_drop.wav")

    }

    playMusic(){
        this.music.currentTime = 0
        void this.music.play()
    }
    
    resumeMusic(){
        this.music.play()
    }

    stopMusic(){
        this.music.pause()
    }


    playButtonEffect(){
        if(this.effectsOn){
            this.buttonEffect.currentTime = 0
            void this.buttonEffect.play()
        }
    }

    playRotateEffect(){
        if(this.effectsOn){
            this.rotateEffect.currentTime = 0
            void this.rotateEffect.play()
        }
    }
    
    playPlaceEffect(){
        if(this.effectsOn){
            this.placeEffect.currentTime = 0
            void this.placeEffect.play()
        }
    }

    playClearEffect(){
        if(this.effectsOn){
            this.clearEffect.currentTime = 0
            void this.clearEffect.play()
        }
    }

    playMoveEffect(){
        if(this.effectsOn){
            this.moveEffect.currentTime = 0
            void this.moveEffect.play()
        }
    }

    playDropEffect(){
        if(this.effectsOn){
            this.dropEffect.currentTime = 0
            void this.dropEffect.play()
        }
    }
}