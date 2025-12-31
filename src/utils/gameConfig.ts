/**
 * 遊戲配置檔
 * 這裡定義遊戲的基本參數
 */

// 格子大小（實際顯示大小 = TILE_SIZE * TILE_SCALE）
export const TILE_SIZE = 16;  // 原始 tile 大小
export const TILE_SCALE = 4;  // 放大倍數
export const GRID_SIZE = TILE_SIZE * TILE_SCALE;  // 實際格子大小 = 64px

// 角色配置
export const CHARACTER_SCALE = 4;  // 角色放大倍數
export const ANIMATION_SPEED = 10;  // 動畫速度（數字越大越慢）

// 移動配置
export const MOVE_SPEED = 8;  // 移動速度（像素/幀），越大移動越快

// 地圖數據 (12列 x 9行，剛好填滿 800x600 的畫面)
// 0 = 可行走的地板, 1 = 牆壁/障礙物
export const MAP_DATA = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 0, 1],
    [1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1],
    [1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

// 可行走的 tile（0 表示可以走）
export const WALKABLE_TILES = [0];
