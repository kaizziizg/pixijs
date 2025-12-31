import { Application, Container, Sprite, Texture } from 'pixi.js';
import { GRID_SIZE, MOVE_SPEED, ANIMATION_SPEED } from './gameConfig';
import type { CharacterAction, CharacterCommand, CharacterState } from './characterTypes';
import { Direction } from './direction';

interface CharacterAnimations {
    // 移動動畫
    [Direction.DOWN]: Texture[];
    [Direction.LEFT]: Texture[];
    [Direction.RIGHT]: Texture[];
    [Direction.UP]: Texture[];
    // IDLE 動畫
    IDLE_DOWN: Texture[];
    IDLE_LEFT: Texture[];
    IDLE_RIGHT: Texture[];
    IDLE_UP: Texture[];
    // 攻擊動畫
    ATTACK_DOWN: Texture[];
    ATTACK_LEFT: Texture[];
    ATTACK_RIGHT: Texture[];
    ATTACK_UP: Texture[];
}

interface CharacterOptions {
    id: string;
    container: Container;
    app: Application;
    animations: CharacterAnimations;
    startGridX: number;
    startGridY: number;
    scale: number;
    mapWidth: number;
    mapHeight: number;
    isBlocked: (gridX: number, gridY: number) => boolean;
    hurtDurationMs?: number;
}

export class Character {
    private readonly id: string;
    private readonly sprite: Sprite;
    private readonly app: Application;
    private readonly animations: CharacterAnimations;
    private readonly mapWidth: number;
    private readonly mapHeight: number;
    private readonly isBlockedFn: (gridX: number, gridY: number) => boolean;
    private readonly hurtDurationMs: number;

    // 狀態
    private state: CharacterState = {
        direction: Direction.DOWN,
        action: 'idle',
        isMoving: false,
        isLocked: false
    };

    // 格子座標（邏輯座標）
    private gridX: number;
    private gridY: number;

    // 像素座標（顯示座標）
    private targetX: number;
    private targetY: number;

    // 動畫
    private currentFrame: number = 0;
    private frameCounter: number = 0;

    private hurtTimer?: ReturnType<typeof setTimeout>;

    constructor(options: CharacterOptions) {
        const { id, container, app, animations, startGridX, startGridY, scale, mapWidth, mapHeight, isBlocked, hurtDurationMs = 400 } = options;

        this.id = id;
        this.app = app;
        this.animations = animations;
        this.gridX = startGridX;
        this.gridY = startGridY;
        this.mapWidth = mapWidth;
        this.mapHeight = mapHeight;
        this.isBlockedFn = isBlocked;
        this.hurtDurationMs = hurtDurationMs;

        this.sprite = new Sprite(animations[Direction.DOWN][0]);
        this.sprite.scale.set(scale);
        this.sprite.anchor.set(0.5, 1);

        this.targetX = (startGridX + 0.5) * GRID_SIZE;
        this.targetY = (startGridY + 1.5) * GRID_SIZE;
        this.sprite.x = this.targetX;
        this.sprite.y = this.targetY;

        container.addChild(this.sprite);
        this.app.ticker.add(this.update);
    }

    public getId() {
        return this.id;
    }

    public getGridPosition() {
        return { x: this.gridX, y: this.gridY };
    }

    public getState(): CharacterState {
        return { ...this.state };
    }

    public handleCommand(command: CharacterCommand): void {
        if (command.direction !== undefined) {
            this.state.direction = command.direction;
        }

        switch (command.action) {
            case 'move':
                this.tryMove(this.state.direction);
                break;
            case 'idle':
                this.setIdle();
                break;
            case 'attack':
                this.enterAction('attack');
                break;
            case 'cast':
                this.enterAction('cast');
                break;
            case 'interact':
                this.enterAction('interact');
                break;
            case 'hurt':
                this.enterHurtState();
                break;
            default:
                break;
        }
    }

    private tryMove(direction: Direction): void {
        // 更新面向，無論能否移動都同步方向
        this.state.direction = direction;

        if (this.state.isLocked || this.state.isMoving) return;

        let newGridX = this.gridX;
        let newGridY = this.gridY;

        switch (direction) {
            case Direction.UP:
                newGridY -= 1;
                break;
            case Direction.DOWN:
                newGridY += 1;
                break;
            case Direction.LEFT:
                newGridX -= 1;
                break;
            case Direction.RIGHT:
                newGridX += 1;
                break;
        }

        if (!this.canWalkTo(newGridX, newGridY)) return;

        this.gridX = newGridX;
        this.gridY = newGridY;
        this.targetX = (newGridX + 0.5) * GRID_SIZE;
        this.targetY = (newGridY + 1.5) * GRID_SIZE;

        this.state.action = 'move';
        this.state.isMoving = true;
        this.currentFrame = 0;
        this.frameCounter = 0;
    }

    private setIdle() {
        this.state.action = 'idle';
        this.state.isMoving = false;
    }

    private enterAction(action: Extract<CharacterAction, 'attack' | 'cast' | 'interact'>) {
        if (this.state.isLocked) return;
        this.state.action = action;
        this.state.isMoving = false;
        this.state.isLocked = true;
        this.currentFrame = 0;
        this.frameCounter = 0;
        
        // 立即顯示第一幀攻擊動畫
        if (action === 'attack') {
            const attackKey = this.getAttackAnimationKey();
            const frames = this.animations[attackKey];
            this.sprite.texture = frames[0];
        }
    }

    private enterHurtState() {
        this.state.action = 'hurt';
        this.state.isLocked = true;
        this.state.isMoving = false;
        this.currentFrame = 0;

        if (this.hurtTimer) {
            clearTimeout(this.hurtTimer);
        }
        this.hurtTimer = setTimeout(() => {
            this.state.isLocked = false;
            this.state.action = 'idle';
        }, this.hurtDurationMs);
    }

    private canWalkTo(gridX: number, gridY: number): boolean {
        if (gridY < 0 || gridY >= this.mapHeight) return false;
        if (gridX < 0 || gridX >= this.mapWidth) return false;
        return !this.isBlockedFn(gridX, gridY);
    }

    private getIdleAnimationKey(): 'IDLE_DOWN' | 'IDLE_LEFT' | 'IDLE_RIGHT' | 'IDLE_UP' {
        switch (this.state.direction) {
            case Direction.DOWN: return 'IDLE_DOWN';
            case Direction.LEFT: return 'IDLE_LEFT';
            case Direction.RIGHT: return 'IDLE_RIGHT';
            case Direction.UP: return 'IDLE_UP';
        }
    }

    private getAttackAnimationKey(): 'ATTACK_DOWN' | 'ATTACK_LEFT' | 'ATTACK_RIGHT' | 'ATTACK_UP' {
        switch (this.state.direction) {
            case Direction.DOWN: return 'ATTACK_DOWN';
            case Direction.LEFT: return 'ATTACK_LEFT';
            case Direction.RIGHT: return 'ATTACK_RIGHT';
            case Direction.UP: return 'ATTACK_UP';
        }
    }

    private update = (): void => {
        // 移動中：更新位置並播放移動動畫
        if (this.state.isMoving) {
            const dx = this.targetX - this.sprite.x;
            const dy = this.targetY - this.sprite.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < MOVE_SPEED) {
                this.sprite.position.set(this.targetX, this.targetY);
                this.state.isMoving = false;
                this.state.action = 'idle';
                this.currentFrame = 0;
                this.frameCounter = 0;
            } else {
                const moveX = (dx / distance) * MOVE_SPEED;
                const moveY = (dy / distance) * MOVE_SPEED;
                this.sprite.position.set(this.sprite.x + moveX, this.sprite.y + moveY);
                
                // 移動中播放移動動畫
                this.frameCounter++;
                if (this.frameCounter >= 4) {
                    this.frameCounter = 0;
                    const frames = this.animations[this.state.direction];
                    this.currentFrame = (this.currentFrame + 1) % frames.length;
                    this.sprite.texture = frames[this.currentFrame];
                }
            }
        } else if (this.state.action === 'attack') {
            // 攻擊動畫播放
            this.frameCounter++;
            if (this.frameCounter >= 6) { // 攻擊動畫速度
                this.frameCounter = 0;
                const attackKey = this.getAttackAnimationKey();
                const frames = this.animations[attackKey];
                this.currentFrame++;
                
                if (this.currentFrame >= frames.length) {
                    // 攻擊動畫結束，回到 idle
                    this.state.action = 'idle';
                    this.state.isLocked = false;
                    this.currentFrame = 0;
                    // 顯示 idle 第一幀
                    const idleKey = this.getIdleAnimationKey();
                    this.sprite.texture = this.animations[idleKey][0];
                } else {
                    this.sprite.texture = frames[this.currentFrame];
                }
            }
        } else {
            // 靜止時播放 IDLE 動畫
            this.frameCounter++;
            if (this.frameCounter >= ANIMATION_SPEED) {
                this.frameCounter = 0;
                const idleKey = this.getIdleAnimationKey();
                const frames = this.animations[idleKey];
                this.currentFrame = (this.currentFrame + 1) % frames.length;
                this.sprite.texture = frames[this.currentFrame];
            }
        }
    };

    public destroy(): void {
        this.app.ticker.remove(this.update);
        if (this.hurtTimer) {
            clearTimeout(this.hurtTimer);
        }
        this.sprite.destroy();
    }
}
