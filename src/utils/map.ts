import { MAP_DATA, mapSize, OBJECT_DATA } from './gameConfig';

interface MapInfo {
    type: "terrain" | "object";
    isBlock: boolean;
}

const blockTerrainValues = [18, 19, 20, 36, 37, 38, 54, 55, 56]; // 假設 1 代表阻擋的地形

export function getMapInfo(): MapInfo[][] {
    const mapInfo: MapInfo[][] = [];

    for (let row = 0; row < mapSize.height; row++) {
        const rowInfo: MapInfo[] = [];
        for (let col = 0; col < mapSize.width; col++) {
            // 預設使用 terrain 類型
            let cellInfo: MapInfo = {
                type: "terrain",
                isBlock: false
            };

            // 檢查 terrain (地形) 數據
            // 假設 MAP_DATA 中的 1 代表障礙物
            const terrainValue = mapSize.height > row && mapSize.width > col ?
                (MAP_DATA[row]?.[col] ?? 0) : 0;
            if (blockTerrainValues.includes(terrainValue)) {
                cellInfo.isBlock = true;
            }

            // 檢查 object (物件) 數據
            // 假設 OBJECT_DATA 中非 0 的值代表有物件
            const objectValue = mapSize.height > row && mapSize.width > col ?
                (OBJECT_DATA[row]?.[col] ?? 0) : 0;

            if (objectValue !== 0) {
                cellInfo.type = "object";
                cellInfo.isBlock = true; // 物件通常會阻擋移動
            }

            rowInfo.push(cellInfo);
        }
        mapInfo.push(rowInfo);
    }

    return mapInfo;
}
