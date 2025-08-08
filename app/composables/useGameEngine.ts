import type { GameState } from './useGameState'
import { useSoundEffects } from '~/composables/useSoundEffects'

export interface Bird {
  x: number
  y: number
  velocity: number
  gravity: number
  jumpPower: number
  size: number
}

export interface Pipe {
  x: number
  topHeight: number
  passed: boolean
  hasPowerUp?: boolean
  powerUpType?: 'shield' | 'slowMotion' | 'doublePoints'
}

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
}

export function useGameEngine(
  gameState: Ref<GameState>,
  onGameOver: () => void,
  onScoreIncrement: () => void
) {
  // Sound effects
  const {
    playJumpSound,
    playScoreSound,
    playCollisionSound,
    playPowerUpSound,
    playGameOverSound,
    triggerHaptic
  } = useSoundEffects()
  
  const canvas = ref<HTMLCanvasElement | null>(null)
  const ctx = ref<CanvasRenderingContext2D | null>(null)
  let animationId: number | null = null

  // Mobile detection
  const isMobile = ref(false)

  // Game objects
  const bird = ref<Bird>({
    x: 100,
    y: 250,
    velocity: 0,
    gravity: 0.2, // Reduced from 0.3 for easier control
    jumpPower: -5, // Reduced from -6 for gentler jumps
    size: 20,
  })

  const pipes = ref<Pipe[]>([])
  const pipeWidth = 60
  const pipeGap = 180 // Increased from 150 for easier passage
  const pipeSpeed = 1.5 // Reduced from 2 for slower movement
  let lastPipeTime = 0
  const pipeInterval = 2000 // Increased from 1500ms for more spacing

  // Particle system
  const particles = ref<Particle[]>([])

  // Responsive scaling factors
  const scaleX = ref(1)
  const scaleY = ref(1)
  const baseWidth = 800 // Base width for scaling calculations
  const baseHeight = 600 // Base height for scaling calculations
  
  // Screen shake effect
  let screenShake = 0
  let screenShakeTimer = 0
  const screenShakeDuration = 200 // ms

  // Power-up system
  let isInvincible = false
  let invincibilityTimer = 0
  const invincibilityDuration = 1500 // 1.5 seconds of invincibility after losing a life
  
  let isShieldActive = false
  let shieldTimer = 0
  const shieldDuration = 5000 // 5 seconds of shield
  
  let isSlowMotionActive = false
  let slowMotionTimer = 0
  const slowMotionDuration = 3000 // 3 seconds of slow motion
  
  let isDoublePointsActive = false
  let doublePointsTimer = 0
  const doublePointsDuration = 4000 // 4 seconds of double points

  // Particle creation functions
  const createJumpParticles = (x: number, y: number) => {
    const particleCount = 8
    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 * i) / particleCount
      const speed = 2 + Math.random() * 2
      particles.value.push({
        x: x * scaleX.value,
        y: y * scaleY.value,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        life: 30,
        maxLife: 30,
        color: '#00ff41',
        size: 2 + Math.random() * 2
      })
    }
  }

  const createCollisionParticles = (x: number, y: number) => {
    const particleCount = 12
    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 * i) / particleCount
      const speed = 3 + Math.random() * 3
      particles.value.push({
        x: x * scaleX.value,
        y: y * scaleY.value,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 45,
        maxLife: 45,
        color: '#ff4444',
        size: 3 + Math.random() * 3
      })
    }
  }

  const createScoreParticles = (x: number, y: number) => {
    const particleCount = 6
    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 * i) / particleCount
      const speed = 1 + Math.random() * 2
      particles.value.push({
        x: x * scaleX.value,
        y: y * scaleY.value,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        life: 60,
        maxLife: 60,
        color: '#ffff00',
        size: 2 + Math.random() * 2
      })
    }
  }

  // Update particles
  const updateParticles = () => {
    particles.value.forEach((particle: Particle, index: number) => {
      particle.x += particle.vx
      particle.y += particle.vy
      particle.vy += 0.1 // Gravity
      particle.life--
      
      if (particle.life <= 0) {
        particles.value.splice(index, 1)
      }
    })
  }

  // Render particles
  const renderParticles = () => {
    if (!ctx.value) return

    particles.value.forEach((particle: Particle) => {
      const alpha = particle.life / particle.maxLife
      ctx.value!.globalAlpha = alpha
      ctx.value!.fillStyle = particle.color
      ctx.value!.fillRect(
        particle.x - particle.size / 2,
        particle.y - particle.size / 2,
        particle.size,
        particle.size
      )
    })
    ctx.value!.globalAlpha = 1
  }

  // Resize canvas function
  const resizeCanvas = () => {
    if (!canvas.value) return

    const rect = canvas.value.getBoundingClientRect()
    const containerWidth = rect.width
    const containerHeight = rect.height

    // Set the canvas size to match the container
    canvas.value.width = containerWidth
    canvas.value.height = containerHeight

    // Calculate scaling factors
    scaleX.value = containerWidth / baseWidth
    scaleY.value = containerHeight / baseHeight

    // Adjust game parameters for mobile if needed
    if (isMobile.value) {
      // Slightly easier controls for mobile
      bird.value.gravity = 0.18
      bird.value.jumpPower = -4.5
    }

    // Force a render after resize
    if (ctx.value) {
      renderGame()
    }
  }

  // Orientation change handler for mobile
  const handleOrientationChange = () => {
    // Small delay to ensure the layout has updated
    setTimeout(resizeCanvas, 100)
  }

  // Game loop
  const gameLoop = (timestamp: number) => {
    // Only run the game loop if we have a valid canvas and context
    if (!canvas.value || !ctx.value) {
      animationId = requestAnimationFrame(gameLoop)
      return
    }

    if (gameState.value === 'playing') {
      updateGame(timestamp)
      renderGame()
    } else {
      // Only render when not playing, don't update physics
      renderGame()
    }

    // Only continue the loop if we still have a valid animation ID
    if (animationId) {
      animationId = requestAnimationFrame(gameLoop)
    }
  }

  // Update game logic
  const updateGame = (timestamp: number) => {
    // Update screen shake
    if (screenShake > 0 && timestamp - screenShakeTimer > screenShakeDuration) {
      screenShake = 0
    }
    
    // Update power-up timers
    if (isInvincible && timestamp - invincibilityTimer > invincibilityDuration) {
      isInvincible = false
    }
    
    if (isShieldActive && timestamp - shieldTimer > shieldDuration) {
      isShieldActive = false
    }
    
    if (isSlowMotionActive && timestamp - slowMotionTimer > slowMotionDuration) {
      isSlowMotionActive = false
    }
    
    if (isDoublePointsActive && timestamp - doublePointsTimer > doublePointsDuration) {
      isDoublePointsActive = false
    }

    // Update bird with terminal velocity and air resistance
    bird.value.velocity += bird.value.gravity

    // Apply air resistance (slight damping)
    if (bird.value.velocity > 0) {
      bird.value.velocity *= 0.99
    }

    // Limit fall speed (terminal velocity) - reduced for easier control
    if (bird.value.velocity > 6) {
      // Reduced from 8
      bird.value.velocity = 6
    }
    bird.value.y += bird.value.velocity

    // Generate pipes
    if (timestamp - lastPipeTime > pipeInterval) {
      generatePipe()
      lastPipeTime = timestamp
    }

    // Update pipes
    const currentPipeSpeed = isSlowMotionActive ? pipeSpeed * 0.5 : pipeSpeed
    pipes.value.forEach((pipe: Pipe, index: number) => {
      pipe.x -= currentPipeSpeed

      // Remove pipes that are off screen
      if (pipe.x + pipeWidth < 0) {
        pipes.value.splice(index, 1)
      }
    })

    // Update particles
    updateParticles()

    // Check collisions
    checkCollisions()

    // Update score
    pipes.value.forEach((pipe: Pipe) => {
      const scaledPipeX = pipe.x * scaleX.value
      const scaledPipeWidth = pipeWidth * scaleX.value
      const scaledBirdX = bird.value.x * scaleX.value

      if (scaledPipeX + scaledPipeWidth < scaledBirdX && !pipe.passed) {
        pipe.passed = true
        onScoreIncrement()
        // Double points if active
        if (isDoublePointsActive) {
          onScoreIncrement()
        }
        // Create score particles
        createScoreParticles(bird.value.x, bird.value.y)
        // Play score sound
        playScoreSound()
        triggerHaptic('light')
      }
    })
  }

  // Render game
  const renderGame = () => {
    if (!ctx.value || !canvas.value) return

    // Apply screen shake
    const shakeX = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0
    const shakeY = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0
    
    ctx.value.save()
    ctx.value.translate(shakeX, shakeY)

    // Clear canvas
    ctx.value.fillStyle = '#1a1a1a'
    ctx.value.fillRect(0, 0, canvas.value.width, canvas.value.height)

    // Draw background grid
    drawGrid()

    // Calculate scaled bird position and size
    const scaledBirdX = bird.value.x * scaleX.value
    const scaledBirdY = bird.value.y * scaleY.value
    const scaledBirdSize =
      bird.value.size * Math.min(scaleX.value, scaleY.value)

    // Draw bird with enhanced visual effects
    const birdRotation = Math.atan2(bird.value.velocity, 2) * 0.5 // Tilt based on velocity
    
    ctx.value.save()
    ctx.value.translate(scaledBirdX, scaledBirdY)
    ctx.value.rotate(birdRotation)
    
    // Bird glow effect
    ctx.value.shadowColor = '#00ff41'
    ctx.value.shadowBlur = 15 * Math.min(scaleX.value, scaleY.value)
    
    // Draw bird body
    if (isInvincible) {
      // Flashing effect for invincibility
      const flashIntensity = Math.sin(performance.now() * 0.01) * 0.5 + 0.5
      ctx.value.fillStyle = `rgba(0, 255, 65, ${flashIntensity})`
    } else {
      ctx.value.fillStyle = '#00ff41'
    }
    
    // Bird body (rounded rectangle)
    const birdWidth = scaledBirdSize
    const birdHeight = scaledBirdSize * 0.8
    const cornerRadius = scaledBirdSize * 0.2
    
    ctx.value.beginPath()
    ctx.value.roundRect(
      -birdWidth / 2,
      -birdHeight / 2,
      birdWidth,
      birdHeight,
      cornerRadius
    )
    ctx.value.fill()
    
    // Bird eye
    ctx.value.fillStyle = '#000000'
    ctx.value.beginPath()
    ctx.value.arc(
      scaledBirdSize * 0.2,
      -scaledBirdSize * 0.2,
      scaledBirdSize * 0.15,
      0,
      Math.PI * 2
    )
    ctx.value.fill()
    
    // Bird wing (animated)
    const wingAngle = Math.sin(performance.now() * 0.02) * 0.3
    ctx.value.save()
    ctx.value.translate(-scaledBirdSize * 0.3, 0)
    ctx.value.rotate(wingAngle)
    ctx.value.fillStyle = '#00cc33'
    ctx.value.fillRect(
      -scaledBirdSize * 0.1,
      -scaledBirdSize * 0.3,
      scaledBirdSize * 0.2,
      scaledBirdSize * 0.6
    )
    ctx.value.restore()
    
    ctx.value.restore()
    ctx.value.shadowBlur = 0
    
    // Draw shield effect if active
    if (isShieldActive) {
      const shieldRadius = scaledBirdSize * 1.5
      const shieldAlpha = Math.sin(performance.now() * 0.01) * 0.3 + 0.7
      
      ctx.value!.globalAlpha = shieldAlpha
      ctx.value!.strokeStyle = '#00ffff'
      ctx.value!.lineWidth = 3 * Math.min(scaleX.value, scaleY.value)
      ctx.value!.shadowColor = '#00ffff'
      ctx.value!.shadowBlur = 10 * Math.min(scaleX.value, scaleY.value)
      
      ctx.value!.beginPath()
      ctx.value!.arc(scaledBirdX, scaledBirdY, shieldRadius, 0, Math.PI * 2)
      ctx.value!.stroke()
      
      ctx.value!.globalAlpha = 1
      ctx.value!.shadowBlur = 0
    }

    // Draw pipes
    pipes.value.forEach((pipe: Pipe) => {
      const scaledPipeX = pipe.x * scaleX.value
      const scaledPipeWidth = pipeWidth * scaleX.value
      const scaledPipeTopHeight = pipe.topHeight * scaleY.value
      const scaledPipeGap = pipeGap * scaleY.value

      // Pipe color based on power-up
      if (pipe.hasPowerUp) {
        ctx.value!.fillStyle = '#ffff00' // Yellow for power-up pipes
      } else {
        ctx.value!.fillStyle = '#00ff41'
      }
      
      ctx.value!.fillRect(scaledPipeX, 0, scaledPipeWidth, scaledPipeTopHeight)
      ctx.value!.fillRect(
        scaledPipeX,
        scaledPipeTopHeight + scaledPipeGap,
        scaledPipeWidth,
        canvas.value!.height - scaledPipeTopHeight - scaledPipeGap
      )

      // Pipe glow effect
      ctx.value!.shadowColor = pipe.hasPowerUp ? '#ffff00' : '#00ff41'
      ctx.value!.shadowBlur = 5 * Math.min(scaleX.value, scaleY.value)
      ctx.value!.fillRect(scaledPipeX, 0, scaledPipeWidth, scaledPipeTopHeight)
      ctx.value!.fillRect(
        scaledPipeX,
        scaledPipeTopHeight + scaledPipeGap,
        scaledPipeWidth,
        canvas.value!.height - scaledPipeTopHeight - scaledPipeGap
      )
      ctx.value!.shadowBlur = 0
      
      // Draw power-up if present
      if (pipe.hasPowerUp && pipe.powerUpType) {
        const powerUpY = scaledPipeTopHeight + scaledPipeGap / 2
        const powerUpSize = 15 * Math.min(scaleX.value, scaleY.value)
        
        ctx.value!.fillStyle = '#ffff00'
        ctx.value!.shadowColor = '#ffff00'
        ctx.value!.shadowBlur = 10 * Math.min(scaleX.value, scaleY.value)
        
        // Draw power-up icon
        ctx.value!.beginPath()
        ctx.value!.arc(
          scaledPipeX + scaledPipeWidth / 2,
          powerUpY,
          powerUpSize,
          0,
          Math.PI * 2
        )
        ctx.value!.fill()
        
        // Draw power-up symbol
        ctx.value!.fillStyle = '#000000'
        ctx.value!.font = `${powerUpSize * 0.8}px Arial`
        ctx.value!.textAlign = 'center'
        ctx.value!.textBaseline = 'middle'
        
        let symbol = '?'
        switch (pipe.powerUpType) {
          case 'shield':
            symbol = '🛡️'
            break
          case 'slowMotion':
            symbol = '⏰'
            break
          case 'doublePoints':
            symbol = '2x'
            break
        }
        
        ctx.value!.fillText(symbol, scaledPipeX + scaledPipeWidth / 2, powerUpY)
        ctx.value!.shadowBlur = 0
      }
    })

    // Render particles
    renderParticles()
    
    ctx.value.restore()
  }

  // Draw background grid with parallax effect
  const drawGrid = () => {
    if (!ctx.value || !canvas.value) return

    ctx.value.strokeStyle = '#00ff41'
    ctx.value.lineWidth = 1
    ctx.value.globalAlpha = 0.1

    // Scale grid spacing based on canvas size
    const gridSpacing = 40 * Math.min(scaleX.value, scaleY.value)
    
    // Parallax offset based on bird position
    const parallaxOffset = (bird.value.x / baseWidth) * gridSpacing * 0.5

    // Vertical lines with parallax
    for (let x = -gridSpacing; x < canvas.value.width + gridSpacing; x += gridSpacing) {
      ctx.value.beginPath()
      ctx.value.moveTo(x + parallaxOffset, 0)
      ctx.value.lineTo(x + parallaxOffset, canvas.value.height)
      ctx.value.stroke()
    }

    // Horizontal lines
    for (let y = 0; y < canvas.value.height; y += gridSpacing) {
      ctx.value.beginPath()
      ctx.value.moveTo(0, y)
      ctx.value.lineTo(canvas.value.width, y)
      ctx.value.stroke()
    }

    // Add some floating particles in background
    const time = performance.now() * 0.001
    for (let i = 0; i < 5; i++) {
      const x = (Math.sin(time + i) * 0.5 + 0.5) * canvas.value.width
      const y = (Math.cos(time * 0.5 + i) * 0.5 + 0.5) * canvas.value.height
      const size = 1 + Math.sin(time + i) * 0.5
      
      ctx.value.globalAlpha = 0.3 + Math.sin(time + i) * 0.2
      ctx.value.fillStyle = '#00ff41'
      ctx.value.fillRect(x, y, size, size)
    }

    ctx.value.globalAlpha = 1
  }

  // Generate new pipe
  const generatePipe = () => {
    if (!canvas.value) return

    // Use scaled canvas height for pipe generation
    const scaledCanvasHeight = canvas.value.height / scaleY.value
    const scaledPipeGap = pipeGap
    const topHeight =
      Math.random() * (scaledCanvasHeight - scaledPipeGap - 100) + 50

    // Randomly add power-ups (10% chance)
    const hasPowerUp = Math.random() < 0.1
    const powerUpTypes: ('shield' | 'slowMotion' | 'doublePoints')[] = ['shield', 'slowMotion', 'doublePoints']
    const powerUpType = hasPowerUp ? powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)] : undefined

    pipes.value.push({
      x: baseWidth, // Use base width for pipe x position
      topHeight: topHeight,
      passed: false,
      hasPowerUp,
      powerUpType,
    })
  }

  // Check collisions
  const checkCollisions = () => {
    if (!canvas.value) return

    // Skip collision checks if invincible
    if (isInvincible) return

    // Calculate scaled bird dimensions
    const scaledBirdSize =
      bird.value.size * Math.min(scaleX.value, scaleY.value)
    const scaledBirdX = bird.value.x * scaleX.value
    const scaledBirdY = bird.value.y * scaleY.value

    // Check if bird hits the ground or ceiling - add some buffer
    const buffer = 5 * Math.min(scaleX.value, scaleY.value) // Scaled buffer
    if (
      scaledBirdY - scaledBirdSize / 2 <= buffer ||
      scaledBirdY + scaledBirdSize / 2 >= canvas.value.height - buffer
    ) {
      onGameOver()
      // Create collision particles
      createCollisionParticles(bird.value.x, bird.value.y)
      // Play collision sound and haptic
      playCollisionSound()
      triggerHaptic('medium')
      // Reset bird position if game continues (lives system)
      if (gameState.value === 'playing') {
        bird.value.y = 250
        bird.value.velocity = 0
        // Start invincibility period
        isInvincible = true
        invincibilityTimer = performance.now()
      }
      return
    }

    // Check pipe collisions - make collision detection slightly more forgiving
    pipes.value.forEach((pipe: Pipe) => {
      const scaledPipeX = pipe.x * scaleX.value
      const scaledPipeWidth = pipeWidth * scaleX.value
      const scaledPipeTopHeight = pipe.topHeight * scaleY.value
      const scaledPipeGap = pipeGap * scaleY.value

      const birdLeft =
        scaledBirdX -
        scaledBirdSize / 2 +
        2 * Math.min(scaleX.value, scaleY.value) // Scaled buffer
      const birdRight =
        scaledBirdX +
        scaledBirdSize / 2 -
        2 * Math.min(scaleX.value, scaleY.value) // Scaled buffer
      const birdTop =
        scaledBirdY -
        scaledBirdSize / 2 +
        2 * Math.min(scaleX.value, scaleY.value) // Scaled buffer
      const birdBottom =
        scaledBirdY +
        scaledBirdSize / 2 -
        2 * Math.min(scaleX.value, scaleY.value) // Scaled buffer

      if (birdRight > scaledPipeX && birdLeft < scaledPipeX + scaledPipeWidth) {
        if (
          birdTop < scaledPipeTopHeight ||
          birdBottom > scaledPipeTopHeight + scaledPipeGap
        ) {
          // Check if shield is active
          if (isShieldActive) {
            // Shield protects from collision
            isShieldActive = false
            shieldTimer = 0
            // Create shield break particles
            createCollisionParticles(bird.value.x, bird.value.y)
            // Play shield break sound
            playCollisionSound()
            triggerHaptic('light')
            return
          }
          
          onGameOver()
          // Create collision particles
          createCollisionParticles(bird.value.x, bird.value.y)
          // Play collision sound and haptic
          playCollisionSound()
          triggerHaptic('medium')
          // Reset bird position if game continues (lives system)
          if (gameState.value === 'playing') {
            bird.value.y = 250
            bird.value.velocity = 0
            // Start invincibility period
            isInvincible = true
            invincibilityTimer = performance.now()
          }
          return
        }
        
        // Check for power-up collection
        if (pipe.hasPowerUp && pipe.powerUpType) {
          const powerUpY = scaledPipeTopHeight + scaledPipeGap / 2
          const powerUpSize = 15 * Math.min(scaleX.value, scaleY.value)
          
          if (
            Math.abs(scaledBirdY - powerUpY) < powerUpSize &&
            Math.abs(scaledBirdX - (scaledPipeX + scaledPipeWidth / 2)) < powerUpSize
          ) {
            // Activate power-up
            switch (pipe.powerUpType) {
              case 'shield':
                isShieldActive = true
                shieldTimer = performance.now()
                break
              case 'slowMotion':
                isSlowMotionActive = true
                slowMotionTimer = performance.now()
                break
              case 'doublePoints':
                isDoublePointsActive = true
                doublePointsTimer = performance.now()
                break
            }
            
            // Remove power-up from pipe
            pipe.hasPowerUp = false
            pipe.powerUpType = undefined
            
            // Create power-up collection particles
            createScoreParticles(bird.value.x, bird.value.y)
            // Play power-up sound and haptic
            playPowerUpSound()
            triggerHaptic('light')
          }
        }
      }
    })
  }

  // Bird jump
  const jump = () => {
    bird.value.velocity = bird.value.jumpPower
    // Create jump particles
    createJumpParticles(bird.value.x, bird.value.y)
    // Play jump sound and haptic
    playJumpSound()
    triggerHaptic('light')
  }

  // Reset game objects
  const resetGameObjects = () => {
    // Reset bird to initial state with clean physics
    // Use scaled position for proper centering
    bird.value.x = 100 // Base x position
    bird.value.y = 250 // Base y position
    bird.value.velocity = 0

    // Clear all pipes
    pipes.value = []
    lastPipeTime = 0

    // Clear all particles
    particles.value = []

    // Force a clean render to ensure bird is visible
    if (ctx.value && canvas.value) {
      renderGame()
    }
  }

  // Initialize canvas
  const initCanvas = async (canvasElement: HTMLCanvasElement) => {
    await nextTick()

    // Stop any existing game loop
    if (animationId) {
      cancelAnimationFrame(animationId)
      animationId = null
    }

    canvas.value = canvasElement
    ctx.value = canvasElement.getContext('2d')

    // Detect mobile device
    isMobile.value =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      ) ||
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0

    // Initial resize
    resizeCanvas()

    // Ensure proper sizing after a brief delay to let DOM settle
    setTimeout(resizeCanvas, 50)

    // Add resize listener
    window.addEventListener('resize', resizeCanvas)

    // Add orientation change listener for mobile
    if (isMobile.value) {
      window.addEventListener('orientationchange', handleOrientationChange)
    }

    // Add ResizeObserver for more precise responsive updates
    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas()
    })

    // Observe the canvas container
    if (canvasElement.parentElement) {
      resizeObserver.observe(canvasElement.parentElement)
    }

    // Start game loop
    animationId = requestAnimationFrame(gameLoop)
  }

  // Watch for game state changes to ensure proper reset
  watch(gameState, (newState: GameState) => {
    if (newState === 'menu' || newState === 'gameOver') {
      // Ensure bird is properly reset when game ends
      bird.value.y = 250
      bird.value.velocity = 0
    }
    // Don't stop the game loop - let it continue running for rendering
  })

  onUnmounted(() => {
    if (animationId) {
      cancelAnimationFrame(animationId)
    }

    // Clean up event listeners
    window.removeEventListener('resize', resizeCanvas)
    if (isMobile.value) {
      window.removeEventListener('orientationchange', handleOrientationChange)
    }
  })

  return {
    canvas,
    bird,
    pipes,
    jump,
    resetGameObjects,
    initCanvas,
    isMobile,
    isShieldActive: readonly(isShieldActive),
    isSlowMotionActive: readonly(isSlowMotionActive),
    isDoublePointsActive: readonly(isDoublePointsActive),
  }
}
