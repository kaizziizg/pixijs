import { get2dArray } from './utils';
import { MapDefinition, MapTilesetConfig } from './mapTypes';

/**
 * 遊戲配置檔
 * 這裡定義遊戲的基本參數
 */
export const mapSize = {
    width: 12,
    height: 9
};

// 格子大小（實際顯示大小 = TILE_SIZE * TILE_SCALE）
export const TILE_SIZE = 16;
export const TILE_SCALE = 4;
export const GRID_SIZE = TILE_SIZE * TILE_SCALE;

// 角色配置
export const CHARACTER_SCALE = 4;
export const ANIMATION_SPEED = 10;  // 動畫速度（每幾幀切換一次，數字越小越快）

// 移動配置
export const MOVE_SPEED = 4;  // 移動速度（像素/幀），降低讓動畫有時間播放

// tileset 配置，避免在多個檔案重複硬編碼
export const BASE_TILESET: MapTilesetConfig = {
    path: '/assets/tilemap/base/tilemap.png',
    tileSize: TILE_SIZE,
    padding: 1,
    columns: 18
};

// 範例地形數據：邊界為牆，內部預留空間與阻擋地形
const TERRAIN_DATA: number[][] = [
    Array(mapSize.width).fill(19),
    [19, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 19],
    [19, 0, 18, 18, 0, 0, 0, 18, 18, 0, 0, 19],
    [19, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 19],
    [19, 0, 0, 36, 0, 0, 0, 0, 36, 0, 0, 19],
    [19, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 19],
    [19, 0, 0, 0, 20, 20, 20, 0, 0, 0, 0, 19],
    [19, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 19],
    Array(mapSize.width).fill(19)
];

// 物件圖層：集中管理，方便擴充
const OBJECT_DATA = get2dArray(mapSize.height, mapSize.width, 0);
OBJECT_DATA[2][5] = 96;
OBJECT_DATA[4][8] = 97;
OBJECT_DATA[6][2] = 98;

export const MAP_DEFINITION: MapDefinition = {
    id: 'base-room',
    size: mapSize,
    terrain: TERRAIN_DATA,
    objects: OBJECT_DATA,
    blockingTerrainIds: [18, 19, 20, 36, 37, 38, 54, 55, 56],
    blockingObjectIds: [96, 97, 98]
};
