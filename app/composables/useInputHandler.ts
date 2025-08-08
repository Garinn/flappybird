import type { GameState } from "./useGameState";

export function useInputHandler(
  gameState: Ref<GameState>,
  onJump: () => void,
  onStartGame: () => void,
  onPauseToggle: () => void,
  onRestartGame: () => void,
) {
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.code === "Space") {
      event.preventDefault();
      if (gameState.value === "playing") {
        onJump();
      } else if (gameState.value === "menu") {
        onStartGame();
      } else if (gameState.value === "paused") {
        onPauseToggle();
      } else if (gameState.value === "gameOver") {
        onRestartGame();
      }
    } else if (event.code === "Escape") {
      if (gameState.value === "playing") {
        onPauseToggle();
      }
    }
  };

  const handleKeyUp = (event: KeyboardEvent) => {
    // Handle key up events if needed
  };

  const handleClick = () => {
    if (gameState.value === "playing") {
      onJump();
    }
  };

  // Touch event handlers for mobile
  const handleTouchStart = (event: TouchEvent) => {
    event.preventDefault();
    if (gameState.value === "playing") {
      onJump();
    } else if (gameState.value === "menu") {
      onStartGame();
    } else if (gameState.value === "paused") {
      onPauseToggle();
    } else if (gameState.value === "gameOver") {
      onRestartGame();
    }
  };

  const handleTouchEnd = (event: TouchEvent) => {
    event.preventDefault();
  };

  onMounted(() => {
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
  });

  onUnmounted(() => {
    window.removeEventListener("keydown", handleKeyDown);
    window.removeEventListener("keyup", handleKeyUp);
  });

  return {
    handleClick,
    handleKeyDown,
    handleKeyUp,
    handleTouchStart,
    handleTouchEnd,
  };
}
