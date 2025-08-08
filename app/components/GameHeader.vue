<template>
  <header
    class="flex flex-col sm:flex-row justify-between items-center p-3 sm:p-5 lg:p-10 bg-black/80 border-b-2 sm:border-b-4 border-green-400 shadow-lg shadow-green-400/30 gap-2 sm:gap-0"
  >
    <div class="relative">
      <h1
        class="text-xl sm:text-3xl lg:text-6xl font-bold text-green-400 tracking-wider animate-pulse drop-shadow-[0_0_10px_rgba(0,255,65,1)] drop-shadow-[0_0_20px_rgba(0,255,65,1)] drop-shadow-[0_0_30px_rgba(0,255,65,1)] text-center sm:text-left"
      >
        FLAPPY BIRD ARCADE
      </h1>
      <div
        class="absolute inset-0 bg-gradient-to-r from-green-400/20 to-transparent animate-pulse"
      ></div>
    </div>
    <div class="flex gap-2 sm:gap-4 lg:gap-8">
      <div
        class="flex flex-col items-center bg-black/60 p-2 sm:p-3 lg:p-5 border-2 border-green-400 rounded-lg shadow-lg shadow-green-400/30"
      >
        <span class="text-xs text-green-300 mb-1">SCORE</span>
        <span class="text-sm sm:text-xl lg:text-2xl font-bold text-green-400">{{
          score
        }}</span>
      </div>
      <div
        class="flex flex-col items-center bg-black/60 p-2 sm:p-3 lg:p-5 border-2 border-green-400 rounded-lg shadow-lg shadow-green-400/30"
      >
        <span class="text-xs text-green-300 mb-1">HIGH SCORE</span>
        <span class="text-sm sm:text-xl lg:text-2xl font-bold text-green-400">{{
          highScore
        }}</span>
      </div>
      <div
        class="flex flex-col items-center bg-black/60 p-2 sm:p-3 lg:p-5 border-2 border-green-400 rounded-lg shadow-lg shadow-green-400/30"
      >
        <span class="text-xs text-green-300 mb-1">LIVES</span>
        <span class="text-sm sm:text-xl lg:text-2xl font-bold text-green-400">{{
          lives
        }}</span>
      </div>
      
      <!-- Power-up Status -->
      <div class="flex gap-1 sm:gap-2">
        <!-- Shield Status -->
        <div
          v-if="isShieldActive"
          class="flex flex-col items-center bg-black/60 p-1 sm:p-2 border-2 border-cyan-400 rounded-lg shadow-lg shadow-cyan-400/50 animate-pulse"
        >
          <span class="text-xs text-cyan-300">🛡️</span>
          <span class="text-xs text-cyan-400 font-bold">SHIELD</span>
        </div>
        
        <!-- Slow Motion Status -->
        <div
          v-if="isSlowMotionActive"
          class="flex flex-col items-center bg-black/60 p-1 sm:p-2 border-2 border-yellow-400 rounded-lg shadow-lg shadow-yellow-400/50 animate-pulse"
        >
          <span class="text-xs text-yellow-300">⏰</span>
          <span class="text-xs text-yellow-400 font-bold">SLOW</span>
        </div>
        
        <!-- Double Points Status -->
        <div
          v-if="isDoublePointsActive"
          class="flex flex-col items-center bg-black/60 p-1 sm:p-2 border-2 border-yellow-400 rounded-lg shadow-lg shadow-yellow-400/50 animate-pulse"
        >
          <span class="text-xs text-yellow-300">2x</span>
          <span class="text-xs text-yellow-400 font-bold">POINTS</span>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
  defineProps<{
    score: number;
    highScore: number;
    lives: number;
    isShieldActive?: boolean;
    isSlowMotionActive?: boolean;
    isDoublePointsActive?: boolean;
  }>();
</script>
