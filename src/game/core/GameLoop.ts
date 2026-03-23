export interface GameLoopCallbacks {
  update: (deltaTime: number) => void;
  render: () => void;
}

export class GameLoop {
  private lastTime: number = 0;
  private running: boolean = false;
  private callbacks: GameLoopCallbacks;

  constructor(callbacks: GameLoopCallbacks) {
    this.callbacks = callbacks;
  }

  start(): void {
    this.running = true;
    this.lastTime = performance.now();
    this.loop();
  }

  stop(): void {
    this.running = false;
  }

  private loop = (): void => {
    if (!this.running) return;

    const currentTime = performance.now();
    const deltaTime = (currentTime - this.lastTime) / 1000; // in seconds
    this.lastTime = currentTime;

    this.callbacks.update(deltaTime);
    this.callbacks.render();

    requestAnimationFrame(this.loop);
  };
}
