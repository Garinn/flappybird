<template>
  <div
    class="flex flex-col lg:flex-row justify-around p-4 sm:p-6 lg:p-10 bg-black/80 border-t-2 sm:border-t-4 border-green-400 shadow-lg shadow-green-400/30"
  >
    <div class="flex flex-col items-center gap-2 sm:gap-4 mb-4 sm:mb-8 lg:mb-0">
      <h3
        class="text-sm sm:text-lg lg:text-xl text-green-300 font-bold drop-shadow-[0_0_5px_rgba(0,255,136,1)]"
      >
        CONTROLS
      </h3>
      <div class="flex gap-2 sm:gap-4 flex-wrap justify-center">
        <button
          @click="onStartGame"
          @touchstart="onStartGame"
          class="px-3 sm:px-6 py-2 sm:py-3 font-mono font-bold text-xs sm:text-base border-2 border-green-400 bg-gradient-to-r from-green-400 to-green-600 text-black shadow-lg shadow-green-400/50 hover:shadow-xl hover:shadow-green-400/70 hover:-translate-y-1 transition-all duration-300 uppercase tracking-wider active:scale-95"
        >
          START
        </button>
        <button
          @click="onPauseToggle"
          @touchstart="onPauseToggle"
          class="px-3 sm:px-6 py-2 sm:py-3 font-mono font-bold text-xs sm:text-base border-2 border-green-400 bg-black/80 text-green-400 hover:bg-green-400 hover:text-black hover:shadow-lg hover:shadow-green-400/50 hover:-translate-y-1 transition-all duration-300 uppercase tracking-wider active:scale-95"
        >
          {{ gameState === 'paused' ? 'RESUME' : 'PAUSE' }}
        </button>
        <button
          @click="onResetGame"
          @touchstart="onResetGame"
          class="px-3 sm:px-6 py-2 sm:py-3 font-mono font-bold text-xs sm:text-base border-2 border-green-400 bg-black/80 text-green-400 hover:bg-green-400 hover:text-black hover:shadow-lg hover:shadow-green-400/50 hover:-translate-y-1 transition-all duration-300 uppercase tracking-wider active:scale-95"
        >
          RESET
        </button>
        <button
          @click="onToggleSound"
          @touchstart="onToggleSound"
          class="px-3 sm:px-6 py-2 sm:py-3 font-mono font-bold text-xs sm:text-base border-2 border-green-400 bg-black/80 text-green-400 hover:bg-green-400 hover:text-black hover:shadow-lg hover:shadow-green-400/50 hover:-translate-y-1 transition-all duration-300 uppercase tracking-wider active:scale-95"
        >
          {{ isSoundEnabled ? 'SOUND ON' : 'SOUND OFF' }}
        </button>
      </div>
    </div>

    <div class="flex flex-col items-center gap-2 sm:gap-4">
      <h3
        class="text-sm sm:text-lg lg:text-xl text-green-300 font-bold drop-shadow-[0_0_5px_rgba(0,255,136,1)]"
      >
        CONTROLLER STATUS
      </h3>
      <div class="flex flex-col items-center gap-1 sm:gap-2">
        <div class="flex items-center gap-2">
          <div
            class="w-2 sm:w-3 h-2 sm:h-3 rounded-full animate-pulse"
            :class="gamepadConnected ? 'bg-green-400' : 'bg-red-400'"
          ></div>
          <span class="text-xs sm:text-sm text-green-300">{{
            gamepadConnected ? 'GAMEPAD CONNECTED' : 'NO GAMEPAD'
          }}</span>
        </div>
        <div class="text-xs text-green-400 text-center px-2">
          TAP / SPACE / GAMEPAD A<br />
          Arrow Keys / D-Pad
        </div>
        
        <!-- Power-up Info -->
        <div class="mt-2 text-center">
          <div class="text-xs text-yellow-400 font-bold mb-1">POWER-UPS</div>
          <div class="text-xs text-green-300 space-y-1">
            <div>🛡️ Shield - Protects from collisions</div>
            <div>⏰ Slow Motion - Slows pipe movement</div>
            <div>2x Double Points - Earn 2x score</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { GameState } from '~/composables/useGameState'

  defineProps<{
    gameState: GameState
    gamepadConnected: boolean
    isSoundEnabled: boolean
  }>()

  const emit = defineEmits<{
    startGame: []
    pauseToggle: []
    resetGame: []
    toggleSound: []
  }>()

  const onStartGame = () => {
    emit('startGame')
  }

  const onPauseToggle = () => {
    emit('pauseToggle')
  }

  const onResetGame = () => {
    emit('resetGame')
  }

  const onToggleSound = () => {
    emit('toggleSound')
  }
</script>
