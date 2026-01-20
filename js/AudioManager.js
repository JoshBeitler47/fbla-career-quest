/**
 * AudioManager - Handles background music and sound effects
 * Manages audio playback, looping, and volume control
 */
class AudioManager {
    constructor() {
        if (AudioManager.instance) {
            return AudioManager.instance;
        }
        AudioManager.instance = this;

        this.bgmTracks = {};
        this.sfx = {};
        this.currentBGM = null;
        this.muted = gameState.settings.audioMuted || false;
        this.bgmVolume = 0.3;
        this.sfxVolume = 0.5;

        this.initAudio();
    }

    /**
     * Initialize audio elements
     */
    initAudio() {
        // Background Music tracks (to be loaded when audio files are provided)
        this.bgmTracks = {
            menu: this.createAudio('assets/audio/menu-theme.mp3', true),
            hub: this.createAudio('assets/audio/audio-hub-bgm.mp3', true),
            anesthesiologist: this.createAudio('assets/audio/audio-anesthesiologist-bgm.mp3', true),
            civilEngineer: this.createAudio('assets/audio/audio-civil-engineer-bgm.mp3', true),
            electricalEngineer: this.createAudio('assets/audio/audio-electrical-engineer-bgm.mp3', true),
            financialAnalyst: this.createAudio('assets/audio/audio-financial-analyst-bgm.mp3', true),
            results: this.createAudio('assets/audio/audio-results-bgm.mp3', false)
        };

        // Sound Effects (to be loaded when audio files are provided)
        this.sfx = {
            buttonClick: this.createAudio('assets/audio/sfx-button_click.mp3', false),
            success: this.createAudio('assets/audio/sfx-success.mp3', false),
            error: this.createAudio('assets/audio/sfx-error.mp3', false),
            warning: this.createAudio('assets/audio/sfx-warning.mp3', false),
            transition: this.createAudio('assets/audio/sfx-woosh.mp3', false),
            heartbeat: this.createAudio('assets/audio/sfx-heartbeat.mp3', true),
            materialPlace: this.createAudio('assets/audio/sfx-material-place.mp3', false),
            materialRemove: this.createAudio('assets/audio/sfx-material-remove.mp3', false),
            welcomeNarration: this.createAudio('assets/audio/welcome-career-quest.mp3', false),
            carStart: this.createAudio('assets/audio/sfx-car-drive.mp3', false),
            carCrash: this.createAudio('assets/audio/sfx-car-crash.mp3', false),
            stressTest: this.createAudio('assets/audio/sfx-stress-test.mp3', false),
            money: this.createAudio('assets/audio/sfx-money.mp3', false)
        };
    }

    /**
     * Create an audio element
     */
    createAudio(src, loop = false) {
        const audio = new Audio();
        audio.src = src;
        audio.loop = loop;
        audio.volume = loop ? this.bgmVolume : this.sfxVolume;
        
        // Handle loading errors gracefully
        audio.addEventListener('error', () => {
            console.warn(`Could not load audio: ${src}`);
        });

        return audio;
    }

    /**
     * Play background music
     */
    playBGM(trackName) {
        if (this.muted) return;

        // Stop current BGM
        if (this.currentBGM) {
            this.currentBGM.pause();
            this.currentBGM.currentTime = 0;
        }

        // Play new BGM
        const track = this.bgmTracks[trackName];
        if (track) {
            this.currentBGM = track;
            const playPromise = track.play().catch(err => {
                // If playback fails (common on page load), retry on first user interaction
                if (err.name === 'NotAllowedError' || err.name === 'NotSupportedError') {
                    console.log('Audio playback deferred until user interaction');
                    this.scheduleRetryOnInteraction(track);
                } else {
                    console.warn('Could not play BGM:', err);
                }
            });
        }
    }

    /**
     * Retry audio playback on first user interaction
     */
    scheduleRetryOnInteraction(track) {
        const retryHandler = () => {
            track.play().catch(err => {
                console.warn('Could not retry audio:', err);
            });
            document.removeEventListener('click', retryHandler);
            document.removeEventListener('keydown', retryHandler);
            document.removeEventListener('touchstart', retryHandler);
        };

        document.addEventListener('click', retryHandler);
        document.addEventListener('keydown', retryHandler);
        document.addEventListener('touchstart', retryHandler);
    }

    /**
     * Stop current background music
     */
    stopBGM() {
        if (this.currentBGM) {
            this.currentBGM.pause();
            this.currentBGM.currentTime = 0;
            this.currentBGM = null;
        }
    }

    /**
     * Play sound effect
     */
    playSFX(effectName) {
        if (this.muted) return;

        const effect = this.sfx[effectName];
        if (effect) {
            effect.currentTime = 0;
            effect.play().catch(err => {
                // If playback fails, retry on first user interaction
                if (err.name === 'NotAllowedError' || err.name === 'NotSupportedError') {
                    console.log('SFX playback deferred until user interaction');
                    this.scheduleRetryOnInteraction(effect);
                } else {
                    console.warn('Could not play SFX:', err);
                }
            });
        }
    }

    /**
     * Toggle mute state
     */
    toggleMute() {
        this.muted = !this.muted;
        
        if (this.muted) {
            this.stopBGM();
        } else {
            // Resume BGM based on current screen
            // This will be called by StateManager when needed
        }

        gameState.updateSettings({ audioMuted: this.muted });
        return this.muted;
    }

    /**
     * Set BGM volume
     */
    setBGMVolume(volume) {
        this.bgmVolume = Math.max(0, Math.min(1, volume));
        Object.values(this.bgmTracks).forEach(track => {
            track.volume = this.bgmVolume;
        });
    }

    /**
     * Set SFX volume
     */
    setSFXVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
        Object.values(this.sfx).forEach(effect => {
            effect.volume = this.sfxVolume;
        });
    }
}

// Create singleton instance
const audioManager = new AudioManager();
