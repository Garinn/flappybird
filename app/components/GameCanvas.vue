<template>
  <div class="w-full max-w-2xl h-64 sm:h-80 md:h-96 lg:h-[500px] relative">
    <div
      class="w-full h-full bg-gradient-to-br from-gray-800 to-gray-700 border-4 sm:border-8 border-gray-600 rounded-2xl sm:rounded-3xl shadow-2xl shadow-green-400/30 relative overflow-hidden"
    >
      <!-- Scan lines overlay -->
      <div
        class="absolute inset-0 bg-gradient-to-br from-transparent via-green-400/5 to-transparent pointer-events-none"
      ></div>
      
      <!-- Animated background particles -->
      <div class="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          v-for="i in 20"
          :key="i"
          class="absolute w-1 h-1 bg-green-400/30 animate-pulse"
          :style="{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${2 + Math.random() * 2}s`
          }"
        ></div>
      </div>

      <!-- Game Canvas Container -->
      <div class="w-full h-full relative">
        <canvas
          ref="gameCanvas"
          class="w-full h-full cursor-none touch-none block"
          @click="handleClick"
          @touchstart="handleTouchStart"
          @touchend="handleTouchEnd"
          @keydown="handleKeyDown"
          @keyup="handleKeyUp"
          tabindex="0"
        ></canvas>
      </div>

      <!-- Life Lost Animation -->
      <div
        v-if="showLifeLost"
        class="absolute inset-0 flex flex-col justify-center items-center pointer-events-none z-10"
      >
        <div
          class="text-4xl sm:text-6xl lg:text-8xl text-red-400 animate-bounce"
        >
          💔
        </div>
        <div
          class="text-lg sm:text-xl lg:text-2xl text-red-400 font-bold mt-4 animate-pulse"
        >
          -1 LIFE
        </div>
      </div>

      <!-- Game Overlay -->
      <div
        v-if="gameState === 'menu'"
        class="absolute inset-0 flex flex-col justify-center items-center bg-black/80"
      >
        <h2
          class="text-2xl sm:text-4xl lg:text-6xl font-bold text-green-400 mb-4 sm:mb-8 animate-pulse text-center px-4"
        >
          FLAPPY BIRD
        </h2>
        <p
          class="text-sm sm:text-xl lg:text-2xl text-green-300 mb-4 sm:mb-8 text-center px-4"
        >
          Tap screen, press SPACE, or use A button to start<br />
          Use arrow keys, gamepad, or tap to control<br />
          You have 3 lives to get the highest score!
        </p>
        <button
          @click="onStartGame"
          @touchstart="onStartGame"
          class="px-4 sm:px-8 py-2 sm:py-4 font-mono font-bold text-lg sm:text-xl border-2 border-green-400 bg-gradient-to-r from-green-400 to-green-600 text-black shadow-lg shadow-green-400/50 hover:shadow-xl hover:shadow-green-400/70 hover:-translate-y-1 transition-all duration-300 uppercase tracking-wider active:scale-95"
        >
          START GAME
        </button>
      </div>

      <div
        v-if="gameState === 'gameOver'"
        class="absolute inset-0 flex flex-col justify-center items-center bg-black/80"
      >
        <h2
          class="text-2xl sm:text-4xl lg:text-6xl font-bold text-red-400 mb-4 text-center px-4"
        >
          GAME OVER
        </h2>
        <p class="text-lg sm:text-2xl lg:text-3xl text-green-300 mb-4">
          Score: {{ score }}
        </p>
        <p class="text-base sm:text-xl lg:text-2xl text-green-300 mb-4 sm:mb-8">
          High Score: {{ highScore }}
        </p>
        <button
          @click="onRestartGame"
          @touchstart="onRestartGame"
          class="px-4 sm:px-8 py-2 sm:py-4 font-mono font-bold text-lg sm:text-xl border-2 border-green-400 bg-gradient-to-r from-green-400 to-green-600 text-black shadow-lg shadow-green-400/50 hover:shadow-xl hover:shadow-green-400/70 hover:-translate-y-1 transition-all duration-300 uppercase tracking-wider active:scale-95"
        >
          PLAY AGAIN
        </button>
        <p class="text-sm sm:text-lg text-green-300 mt-4 text-center px-4">
          Tap screen, press A button or SPACE to restart
        </p>
      </div>

      <!-- Pause Overlay -->
      <div
        v-if="gameState === 'paused'"
        class="absolute inset-0 flex flex-col justify-center items-center bg-black/80"
      >
        <h2
          class="text-2xl sm:text-4xl lg:text-6xl font-bold text-yellow-400 mb-4 sm:mb-8 text-center px-4"
        >
          PAUSED
        </h2>
        <p
          class="text-sm sm:text-xl lg:text-2xl text-green-300 mb-4 sm:mb-8 text-center px-4"
        >
          Tap screen, press SPACE or A button to resume
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { GameState } from '~/composables/useGameState'

  const props = defineProps<{
    gameState: GameState
    score: number
    highScore: number
    lives: number
  }>()

  const emit = defineEmits<{
    startGame: []
    restartGame: []
    jump: []
    pauseToggle: []
  }>()

  const gameCanvas = ref<HTMLCanvasElement | null>(null)
  const showLifeLost = ref(false)

  const handleClick = () => {
    if (props.gameState === 'playing') {
      emit('jump')
    }
  }

  const handleTouchStart = (event: TouchEvent) => {
    event.preventDefault()
    if (props.gameState === 'playing') {
      emit('jump')
    }
  }

  const handleTouchEnd = (event: TouchEvent) => {
    event.preventDefault()
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.code === 'Space') {
      event.preventDefault()
      if (props.gameState === 'playing') {
        emit('jump')
      } else if (props.gameState === 'menu') {
        emit('startGame')
      } else if (props.gameState === 'paused') {
        emit('pauseToggle')
      } else if (props.gameState === 'gameOver') {
        emit('restartGame')
      }
    } else if (event.code === 'Escape') {
      if (props.gameState === 'playing') {
        emit('pauseToggle')
      }
    }
  }

  const handleKeyUp = (event: KeyboardEvent) => {
    // Handle key up events if needed
  }

  const onStartGame = () => {
    emit('startGame')
  }

  const onRestartGame = () => {
    emit('restartGame')
  }

  // Watch for lives changes to show life lost message
  watch(
    () => props.lives,
    (newLives: number, oldLives: number) => {
      if (oldLives && newLives < oldLives && newLives > 0) {
        showLifeLost.value = true
        setTimeout(() => {
          showLifeLost.value = false
        }, 800) // Show for 0.8 seconds - much shorter and less disruptive
      }
    }
  )

  // Focus canvas when game starts
  watch(
    () => props.gameState,
    (newState: GameState) => {
      if (newState === 'playing' && gameCanvas.value) {
        gameCanvas.value.focus()
      }
    }
  )

  onMounted(() => {
    if (gameCanvas.value) {
      gameCanvas.value.focus()
    }
  })
</script>

<style scoped>
  canvas:focus {
    outline: none;
  }

  /* Prevent text selection on mobile */
  * {
    -webkit-touch-callout: none;
    -webkit-user-select: none;
    -khtml-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
    user-select: none;
  }

  /* Prevent zoom on double tap */
  canvas {
    touch-action: manipulation;
  }

  /* Ensure canvas container fits properly */
  .w-full.h-full.relative {
    overflow: hidden;
  }

  /* Mobile-specific canvas sizing */
  @media (max-width: 640px) {
    canvas {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }
  }
</style>
