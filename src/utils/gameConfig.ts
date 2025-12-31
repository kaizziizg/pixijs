import { get2dArray } from "./utils";

/**
 * 遊戲配置檔
 * 這裡定義遊戲的基本參數
 */
export const mapSize = {
    width: 12,  // 地圖寬度（格子數）
    height: 9   // 地圖高度（格子數）
}

// 格子大小（實際顯示大小 = TILE_SIZE * TILE_SCALE）
export const TILE_SIZE = 16;  // 原始 tile 大小
export const TILE_SCALE = 4;  // 放大倍數
export const GRID_SIZE = TILE_SIZE * TILE_SCALE;  // 實際格子大小 = 64px

// 角色配置
export const CHARACTER_SCALE = 4;  // 角色放大倍數
export const ANIMATION_SPEED = 10;  // 動畫速度（數字越大越慢）

// 移動配置
export const MOVE_SPEED = 8;  // 移動速度（像素/幀），越大移動越快

// 根據 mapSize.width 和 mapSize.height 隨機生成 0,1 兩種 tile 的地圖數據
export const MAP_DATA = Array.from({ length: mapSize.height }, () =>
    Array.from({ length: mapSize.width }, () => Math.random() > 0.5 ? 1 : 0)
);

export let OBJECT_DATA = get2dArray(mapSize.height, mapSize.width, 0);
OBJECT_DATA[2][3] = 96;
OBJECT_DATA[4][5] = 97;
OBJECT_DATA[6][7] = 98;

// 可行走的 tile（0 表示可以走）
export const WALKABLE_TILES = [0];
