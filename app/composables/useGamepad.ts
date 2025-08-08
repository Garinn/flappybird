export function useGamepad() {
  const gamepadConnected = ref(false);
  let gamepad: Gamepad | null = null;
  let gamepadPollInterval: number | null = null;

  const checkGamepad = () => {
    const gamepads = navigator.getGamepads();
    for (const gp of gamepads) {
      if (gp) {
        gamepadConnected.value = true;
        gamepad = gp;
        break;
      }
    }

    if (!gamepads.some((gp) => gp)) {
      gamepadConnected.value = false;
      gamepad = null;
    }
  };

  const isButtonPressed = (buttonIndex: number): boolean => {
    if (!gamepad) return false;
    return gamepad.buttons[buttonIndex]?.pressed || false;
  };

  const getAxisValue = (axisIndex: number): number => {
    if (!gamepad) return 0;
    return gamepad.axes[axisIndex] || 0;
  };

  const isJumpPressed = (): boolean => {
    if (!gamepad) return false;

    // A button (0) or D-pad up (12) or left stick up (axes[1] < -0.5)
    return isButtonPressed(0) || isButtonPressed(12) || getAxisValue(1) < -0.5;
  };

  const isMenuConfirmPressed = (): boolean => {
    if (!gamepad) return false;

    // A button (0) for menu confirmation
    return isButtonPressed(0);
  };

  const isMenuBackPressed = (): boolean => {
    if (!gamepad) return false;

    // B button (1) for menu back/cancel
    return isButtonPressed(1);
  };

  const isMenuUpPressed = (): boolean => {
    if (!gamepad) return false;

    // D-pad up (12) or left stick up (axes[1] < -0.5)
    return isButtonPressed(12) || getAxisValue(1) < -0.5;
  };

  const isMenuDownPressed = (): boolean => {
    if (!gamepad) return false;

    // D-pad down (13) or left stick down (axes[1] > 0.5)
    return isButtonPressed(13) || getAxisValue(1) > 0.5;
  };

  const isMenuLeftPressed = (): boolean => {
    if (!gamepad) return false;

    // D-pad left (14) or left stick left (axes[0] < -0.5)
    return isButtonPressed(14) || getAxisValue(0) < -0.5;
  };

  const isMenuRightPressed = (): boolean => {
    if (!gamepad) return false;

    // D-pad right (15) or left stick right (axes[0] > 0.5)
    return isButtonPressed(15) || getAxisValue(0) > 0.5;
  };

  onMounted(() => {
    // Start gamepad polling
    gamepadPollInterval = setInterval(checkGamepad, 16); // ~60fps
  });

  onUnmounted(() => {
    if (gamepadPollInterval) {
      clearInterval(gamepadPollInterval);
    }
  });

  return {
    gamepadConnected,
    isJumpPressed,
    isMenuConfirmPressed,
    isMenuBackPressed,
    isMenuUpPressed,
    isMenuDownPressed,
    isMenuLeftPressed,
    isMenuRightPressed,
    isButtonPressed,
    getAxisValue,
  };
}
