<template>
  <footer class="p-3 sm:p-5 lg:p-6 bg-black/80 border-t-2 border-green-400">
    <div class="flex justify-between items-center">
      <div class="flex flex-col sm:flex-row items-center gap-2">
        <span
          class="text-sm sm:text-lg lg:text-xl text-green-300 font-bold drop-shadow-[0_0_5px_rgba(0,255,136,1)] animate-pulse text-center sm:text-left"
        >
          {{ statusMessage }}
        </span>
        
        <!-- Game tips -->
        <div v-if="gameState === 'playing'" class="text-xs text-green-400 text-center sm:text-left">
          <div class="flex items-center gap-1">
            <span>💡</span>
            <span>Collect yellow power-ups for bonuses!</span>
          </div>
        </div>
      </div>
      
      <div class="flex gap-2 sm:gap-3">
        <div
          class="w-2 sm:w-3 h-2 sm:h-3 bg-green-400 rounded-full shadow-lg shadow-green-400/50 animate-pulse"
        ></div>
        <div
          class="w-2 sm:w-3 h-2 sm:h-3 bg-green-400 rounded-full shadow-lg shadow-green-400/50 animate-pulse"
          style="animation-delay: 0.5s"
        ></div>
        <div
          class="w-2 sm:w-3 h-2 sm:h-3 bg-green-400 rounded-full shadow-lg shadow-green-400/50 animate-pulse"
          style="animation-delay: 1s"
        ></div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
  import type { GameState } from "~/composables/useGameState";

  const props = defineProps<{
    gameState: GameState;
  }>();

  const statusMessage = computed(() => {
    switch (props.gameState) {
      case "menu":
        return "TAP START TO BEGIN";
      case "playing":
        return "FLY THROUGH THE PIPES!";
      case "paused":
        return "GAME PAUSED";
      case "gameOver":
        return "GAME OVER";
      default:
        return "TAP START TO BEGIN";
    }
  });
</script>
