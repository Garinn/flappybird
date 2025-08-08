<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900 flex flex-col font-mono text-green-400 overflow-hidden">
    <!-- Header with game title -->
    <GameHeader 
      :score="score" 
      :high-score="highScore" 
      :lives="lives" 
      :is-shield-active="isShieldActive"
      :is-slow-motion-active="isSlowMotionActive"
      :is-double-points-active="isDoublePointsActive"
    />

    <!-- Main game area -->
    <main class="flex-1 flex justify-center items-center p-4 sm:p-6 lg:p-10">
      <GameCanvas
        :game-state="gameState"
        :score="score"
        :high-score="highScore"
        :lives="lives"
        @start-game="handleStartGame"
        @restart-game="handleRestartGame"
        @jump="handleJump"
        @pause-toggle="handlePauseToggle"
        ref="gameCanvasRef"
      />
    </main>

    <!-- Control panel -->
    <GameControls
      :game-state="gameState"
      :gamepad-connected="gamepadConnected"
      :is-sound-enabled="isSoundEnabled"
      @start-game="handleStartGame"
      @pause-toggle="handlePauseToggle"
      @reset-game="handleResetGame"
      @toggle-sound="handleToggleSound"
    />

    <!-- Footer with additional info -->
    <GameFooter :game-state="gameState" />
  </div>
</template>

<script setup lang="ts">
import { useGameState } from '~/composables/useGameState'
import { useGamepad } from '~/composables/useGamepad'
import { useGameEngine } from '~/composables/useGameEngine'
import { useInputHandler } from '~/composables/useInputHandler'
import { useSoundEffects } from '~/composables/useSoundEffects'
import GameHeader from '~/components/GameHeader.vue'
import GameCanvas from '~/components/GameCanvas.vue'
import GameControls from '~/components/GameControls.vue'
import GameFooter from '~/components/GameFooter.vue'

// Game state management
const {
  gameState,
  score,
  highScore,
  lives,
  startGame,
  togglePause,
  gameOver,
  resetGame,
  restartGame,
  incrementScore
} = useGameState()

// Gamepad support
const { 
  gamepadConnected, 
  isJumpPressed, 
  isMenuConfirmPressed, 
  isMenuBackPressed,
  isMenuUpPressed,
  isMenuDownPressed,
  isMenuLeftPressed,
  isMenuRightPressed
} = useGamepad()

// Sound effects
const { 
  isSoundEnabled, 
  toggleSound 
} = useSoundEffects()

// Game engine
const gameCanvasRef = ref<InstanceType<typeof GameCanvas> | null>(null)
const { 
  canvas, 
  bird, 
  pipes, 
  jump, 
  resetGameObjects, 
  initCanvas,
  isShieldActive,
  isSlowMotionActive,
  isDoublePointsActive
} = useGameEngine(
  gameState,
  gameOver,
  incrementScore
)

// Input handling
const { handleClick, handleKeyDown, handleKeyUp, handleTouchStart, handleTouchEnd } = useInputHandler(
  gameState,
  handleJump,
  handleStartGame,
  handlePauseToggle,
  handleRestartGame
)

// Event handlers
function handleStartGame() {
  startGame()
  if (gameCanvasRef.value?.$el) {
    const canvasElement = gameCanvasRef.value.$el.querySelector('canvas')
    if (canvasElement) {
      initCanvas(canvasElement)
    }
  }
  // Ensure bird is reset when starting
  resetGameObjects()
}

function handleRestartGame() {
  restartGame()
  resetGameObjects()
  // The game loop continues running, just reset the objects
}

function handleJump() {
  if (gameState.value === 'playing') {
    jump()
  }
}

function handlePauseToggle() {
  togglePause()
}

function handleResetGame() {
  resetGame()
  resetGameObjects()
}

function handleToggleSound() {
  toggleSound()
}

// Watch for gamepad input
watch(gameState, (newState: string) => {
  if (newState === 'playing') {
    // Focus canvas when game starts
    if (gameCanvasRef.value?.$el) {
      const canvasElement = gameCanvasRef.value.$el.querySelector('canvas')
      if (canvasElement) {
        canvasElement.focus()
      }
    }
  }
})

// Gamepad input polling
let gamepadPollInterval: number | null = null
let lastMenuInputTime = 0
const MENU_INPUT_DELAY = 200 // ms between menu inputs to prevent rapid firing

onMounted(() => {
  // Start gamepad polling for jump input and menu navigation
  gamepadPollInterval = setInterval(() => {
    const currentTime = Date.now()
    
    // Handle jump input during gameplay
    if (gameState.value === 'playing' && isJumpPressed()) {
      handleJump()
    }
    
    // Handle menu navigation with input delay to prevent rapid firing
    if (currentTime - lastMenuInputTime > MENU_INPUT_DELAY) {
      // Menu navigation
      if (gameState.value === 'menu') {
        if (isMenuConfirmPressed()) {
          handleStartGame()
          lastMenuInputTime = currentTime
        }
      }
      
      // Game over screen navigation
      if (gameState.value === 'gameOver') {
        if (isMenuConfirmPressed()) {
          handleRestartGame()
          lastMenuInputTime = currentTime
        }
      }
      
      // Pause screen navigation
      if (gameState.value === 'paused') {
        if (isMenuConfirmPressed()) {
          handlePauseToggle()
          lastMenuInputTime = currentTime
        }
      }
    }
  }, 16) // ~60fps
})

// Cleanup
onUnmounted(() => {
  if (gamepadPollInterval) {
    clearInterval(gamepadPollInterval)
  }
})
</script>

<style scoped>
/* Custom animations that aren't available in Tailwind */
@keyframes glow {
  from { 
    text-shadow: 0 0 10px #00ff41, 0 0 20px #00ff41, 0 0 30px #00ff41; 
  }
  to { 
    text-shadow: 0 0 15px #00ff41, 0 0 25px #00ff41, 0 0 35px #00ff41; 
  }
}

@keyframes lightPulse {
  0%, 100% { 
    opacity: 0.5; 
    transform: scale(1); 
  }
  50% { 
    opacity: 1; 
    transform: scale(1.2); 
  }
}

/* Apply custom animations */
.animate-glow {
  animation: glow 2s ease-in-out infinite alternate;
}

.animate-light-pulse {
  animation: lightPulse 1.5s ease-in-out infinite;
}

/* Mobile-specific styles */
@media (max-width: 640px) {
  .min-h-screen {
    min-height: 100vh;
    min-height: 100dvh; /* Dynamic viewport height for mobile */
  }
}
</style>
