export class SoundManager {
    effectsOn: boolean
    musicOn: boolean

    music: HTMLAudioElement

    buttonEffect: HTMLAudioElement
    rotateEffect: HTMLAudioElement
    placeEffect: HTMLAudioElement
    clearEffect: HTMLAudioElement
    moveEffect: HTMLAudioElement
    dropEffect: HTMLAudioElement

    constructor() {
        this.effectsOn = true
        this.musicOn = true

        this.music = new Audio("https://raw.githubusercontent.com/abdulrahman-590/paper-tetris/main/tetris_bgm.wav")
        this.music.load()
        this.music.loop = true
        this.music.volume = 0.4

        // yea yea, ik list and loop wouldve been better
        // BUT I like it dis way, cry more [evil laugh]

        this.buttonEffect = new Audio("/audio/toggle_001.ogg")
        this.buttonEffect.load()

        this.rotateEffect = new Audio("/audio/rotate.mp3")
        this.rotateEffect.load()

        this.placeEffect = new Audio("/audio/drop.ogg")
        this.placeEffect.load()

        this.clearEffect = new Audio("/audio/clear.ogg")
        this.clearEffect.load()

        this.moveEffect = new Audio("/audio/move.wav")
        this.moveEffect.load()

        this.dropEffect = new Audio("/audio/hard_drop.wav")
        this.dropEffect.load()

    }

    playMusic() {
        this.music.currentTime = 0
        void this.music.play()
    }

    resumeMusic() {
        this.music.play()
    }

    stopMusic() {
        this.music.pause()
    }


    playButtonEffect() {
        if (this.effectsOn) {
            this.buttonEffect.currentTime = 0
            void this.buttonEffect.play()
        }
    }

    playRotateEffect() {
        if (this.effectsOn) {
            this.rotateEffect.currentTime = 0
            void this.rotateEffect.play()
        }
    }

    playPlaceEffect() {
        if (this.effectsOn) {
            this.placeEffect.currentTime = 0
            void this.placeEffect.play()
        }
    }

    playClearEffect() {
        if (this.effectsOn) {
            this.clearEffect.currentTime = 0
            void this.clearEffect.play()
        }
    }

    playMoveEffect() {
        if (this.effectsOn) {
            this.moveEffect.currentTime = 0
            void this.moveEffect.play()
        }
    }

    playDropEffect() {
        if (this.effectsOn) {
            this.dropEffect.currentTime = 0
            void this.dropEffect.play()
        }
    }
}