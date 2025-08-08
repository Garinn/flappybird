export type GameState = "menu" | "playing" | "paused" | "gameOver";
import { useSoundEffects } from '~/composables/useSoundEffects'

export function useGameState() {
  const gameState = ref<GameState>("menu");
  const score = ref(0);
  const highScore = ref(0);
  const lives = ref(3);
  
  // Sound effects
  const { playGameOverSound } = useSoundEffects()

  const startGame = () => {
    if (gameState.value === "menu" || gameState.value === "gameOver") {
      resetGame();
      gameState.value = "playing";
    } else if (gameState.value === "paused") {
      gameState.value = "playing";
    }
  };

  const pauseGame = () => {
    if (gameState.value === "playing") {
      gameState.value = "paused";
    }
  };

  const resumeGame = () => {
    if (gameState.value === "paused") {
      gameState.value = "playing";
    }
  };

  const togglePause = () => {
    if (gameState.value === "playing") {
      pauseGame();
    } else if (gameState.value === "paused") {
      resumeGame();
    }
  };

  const gameOver = () => {
    lives.value--;

    if (lives.value <= 0) {
      // Final game over - reset lives for next game
      gameState.value = "gameOver";
      lives.value = 3;
      // Play game over sound
      playGameOverSound()
    } else {
      // Still have lives left - continue playing
      // The game engine will reset the bird position
      // We stay in 'playing' state
    }
  };

  const resetGame = () => {
    score.value = 0;
    lives.value = 3;
    gameState.value = "menu";
  };

  const restartGame = () => {
    resetGame();
    startGame();
  };

  const incrementScore = () => {
    score.value++;
    if (score.value > highScore.value) {
      highScore.value = score.value;
    }
  };

  return {
    gameState,
    score,
    highScore,
    lives,
    startGame,
    pauseGame,
    resumeGame,
    togglePause,
    gameOver,
    resetGame,
    restartGame,
    incrementScore,
  };
}
