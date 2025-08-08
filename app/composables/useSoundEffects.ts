export function useSoundEffects() {
  const audioContext = ref<AudioContext | null>(null)
  const isSoundEnabled = ref(true)
  const isHapticEnabled = ref(true)

  // Initialize audio context
  const initAudio = () => {
    if (typeof window !== 'undefined' && !audioContext.value) {
      audioContext.value = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
  }

  // Generate tone
  const playTone = (frequency: number, duration: number, type: OscillatorType = 'sine') => {
    if (!audioContext.value || !isSoundEnabled.value) return

    const oscillator = audioContext.value.createOscillator()
    const gainNode = audioContext.value.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.value.destination)

    oscillator.frequency.setValueAtTime(frequency, audioContext.value.currentTime)
    oscillator.type = type

    gainNode.gain.setValueAtTime(0.1, audioContext.value.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.value.currentTime + duration)

    oscillator.start(audioContext.value.currentTime)
    oscillator.stop(audioContext.value.currentTime + duration)
  }

  // Sound effects
  const playJumpSound = () => {
    playTone(800, 0.1, 'square')
  }

  const playScoreSound = () => {
    playTone(1000, 0.2, 'sine')
    setTimeout(() => playTone(1200, 0.2, 'sine'), 100)
  }

  const playCollisionSound = () => {
    playTone(200, 0.3, 'sawtooth')
    setTimeout(() => playTone(150, 0.3, 'sawtooth'), 100)
  }

  const playPowerUpSound = () => {
    playTone(600, 0.1, 'sine')
    setTimeout(() => playTone(800, 0.1, 'sine'), 50)
    setTimeout(() => playTone(1000, 0.1, 'sine'), 100)
  }

  const playGameOverSound = () => {
    playTone(300, 0.5, 'sawtooth')
    setTimeout(() => playTone(250, 0.5, 'sawtooth'), 200)
    setTimeout(() => playTone(200, 0.5, 'sawtooth'), 400)
  }

  // Haptic feedback
  const triggerHaptic = (pattern: 'light' | 'medium' | 'heavy' = 'light') => {
    if (!isHapticEnabled.value || typeof navigator === 'undefined' || !navigator.vibrate) return

    const patterns = {
      light: [10],
      medium: [20, 10, 20],
      heavy: [50, 20, 50]
    }

    navigator.vibrate(patterns[pattern])
  }

  // Toggle sound
  const toggleSound = () => {
    isSoundEnabled.value = !isSoundEnabled.value
  }

  // Toggle haptic
  const toggleHaptic = () => {
    isHapticEnabled.value = !isHapticEnabled.value
  }

  // Initialize on mount
  onMounted(() => {
    initAudio()
  })

  return {
    playJumpSound,
    playScoreSound,
    playCollisionSound,
    playPowerUpSound,
    playGameOverSound,
    triggerHaptic,
    toggleSound,
    toggleHaptic,
    isSoundEnabled,
    isHapticEnabled
  }
}
