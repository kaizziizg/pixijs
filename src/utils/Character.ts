/**
 * 角色控制器
 * 負責處理角色的移動、動畫、方向等邏輯
 */

import { Application, Container, Sprite, Texture } from 'pixi.js';
import { GRID_SIZE, MOVE_SPEED, ANIMATION_SPEED } from './gameConfig';

// 方向枚舉
export enum Direction {
    DOWN = 0,   // 下 - 對應 spritesheet 第 0 行
    LEFT = 1,   // 左 - 對應 spritesheet 第 1 行
    RIGHT = 2,  // 右 - 對應 spritesheet 第 2 行
    UP = 3      // 上 - 對應 spritesheet 第 3 行
}

interface CharacterAnimations {
    [Direction.DOWN]: Texture[];
    [Direction.LEFT]: Texture[];
    [Direction.RIGHT]: Texture[];
    [Direction.UP]: Texture[];
}

export class Character {
    private sprite: Sprite;
    private app: Application;

    // 格子座標（邏輯座標）
    private gridX: number;
    private gridY: number;

    // 像素座標（顯示座標）
    private targetX: number;
    private targetY: number;

    private mapWidth: number;
    private mapHeight: number;
    private isBlockedFn: (gridX: number, gridY: number) => boolean;

    // 移動狀態
    private isMoving: boolean = false;
    private currentDirection: Direction = Direction.DOWN;

    // 動畫相關
    private animations: CharacterAnimations;
    private currentFrame: number = 0;
    private frameCounter: number = 0;

    constructor(
        container: Container,
        app: Application,
        animations: CharacterAnimations,
        startGridX: number,
        startGridY: number,
        scale: number,
        mapWidth: number,
        mapHeight: number,
        isBlocked: (gridX: number, gridY: number) => boolean
    ) {
        this.app = app;
        this.gridX = startGridX;
        this.gridY = startGridY;
        this.animations = animations;
        this.mapWidth = mapWidth;
        this.mapHeight = mapHeight;
        this.isBlockedFn = isBlocked;

        // 建立 sprite
        this.sprite = new Sprite(animations[Direction.DOWN][0]);
        this.sprite.scale.set(scale);

        // 設定錨點為底部中心，讓角色「站立」在格子上
        // anchor (0.5, 1) 表示：水平置中，垂直底部對齊
        this.sprite.anchor.set(0.5, 1);

        // 計算初始像素位置（格子中心底部）
        // X: 格子中心位置
        // Y: 格子中心位置（角色錨點在底部，所以會站在格子中央）
        this.targetX = (startGridX + 0.5) * GRID_SIZE;
        this.targetY = (startGridY + 1.5) * GRID_SIZE;
        this.sprite.x = this.targetX;
        this.sprite.y = this.targetY;

        container.addChild(this.sprite);

        // 開始動畫更新
        this.app.ticker.add(this.update, this);
    }

    /**
     * 嘗試向指定方向移動一格
     */
    public move(direction: Direction): void {
        // 如果正在移動，忽略新的移動指令
        if (this.isMoving) return;

        // 更新朝向
        this.currentDirection = direction;

        // 計算目標格子座標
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

        // 檢查是否可以移動（邊界檢查 + 碰撞檢測）
        if (this.canWalkTo(newGridX, newGridY)) {
            // 更新格子座標
            this.gridX = newGridX;
            this.gridY = newGridY;

            // 計算目標像素座標（格子中心底部）
            this.targetX = (newGridX + 0.5) * GRID_SIZE;
            this.targetY = (newGridY + 1.5) * GRID_SIZE;

            // 標記為移動中
            this.isMoving = true;
        }
    }

    /**
     * 檢查指定格子是否可以行走
     */
    private canWalkTo(gridX: number, gridY: number): boolean {
        // 邊界檢查
        if (gridY < 0 || gridY >= this.mapHeight) return false;
        if (gridX < 0 || gridX >= this.mapWidth) return false;

        return !this.isBlockedFn(gridX, gridY);
    }

    /**
     * 每幀更新（處理移動插值和動畫）
     */
    private update(): void {
        // 處理移動插值（平滑移動）
        if (this.isMoving) {
            const dx = this.targetX - this.sprite.x;
            const dy = this.targetY - this.sprite.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < MOVE_SPEED) {
                // 到達目標位置
                this.sprite.x = this.targetX;
                this.sprite.y = this.targetY;
                this.isMoving = false;
                this.currentFrame = 0; // 重置為第一幀（站立姿勢）
            } else {
                // 朝目標移動
                this.sprite.x += (dx / distance) * MOVE_SPEED;
                this.sprite.y += (dy / distance) * MOVE_SPEED;
            }
        }

        // 更新動畫幀（只有在移動時才播放行走動畫）
        if (this.isMoving) {
            this.frameCounter++;
            if (this.frameCounter >= ANIMATION_SPEED) {
                this.frameCounter = 0;
                const frames = this.animations[this.currentDirection];
                this.currentFrame = (this.currentFrame + 1) % frames.length;
                this.sprite.texture = frames[this.currentFrame];
            }
        } else {
            // 靜止時顯示當前方向的第一幀（站立姿勢）
            this.sprite.texture = this.animations[this.currentDirection][0];
        }
    }

    /**
     * 獲取當前格子座標
     */
    public getGridPosition() {
        return { x: this.gridX, y: this.gridY };
    }

    /**
     * 銷毀角色
     */
    public destroy(): void {
        this.app.ticker.remove(this.update, this);
        this.sprite.destroy();
    }
}
