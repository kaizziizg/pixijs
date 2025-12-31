export type TileMatrix = number[][];

export interface MapDefinition {
    id: string;
    size: { width: number; height: number };
    terrain: TileMatrix;
    objects: TileMatrix;
    blockingTerrainIds: number[];
    blockingObjectIds?: number[];
}

export interface MapTilesetConfig {
    path: string;
    tileSize: number;
    padding?: number;
    columns: number;
}
