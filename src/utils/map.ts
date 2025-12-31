import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { loadTilemap } from './assets';
import { GRID_SIZE, TILE_SCALE } from './gameConfig';
import { MapDefinition, MapTilesetConfig } from './mapTypes';

export interface MapSystem {
    layers: {
        terrain: Container;
        objects: Container;
        grid?: Graphics;
    };
    isBlocked: (gridX: number, gridY: number) => boolean;
    destroy: () => void;
}

interface BuildOptions {
    showGrid?: boolean;
}

interface TilesetPair {
    terrain: MapTilesetConfig;
    objects?: MapTilesetConfig;
}

export async function createMapSystem(
    definition: MapDefinition,
    tilesets: TilesetPair,
    options: BuildOptions = {}
): Promise<MapSystem> {
    const terrainTileset = tilesets.terrain;
    const objectTileset = tilesets.objects ?? terrainTileset;

    const [terrainTiles, objectTiles] = await Promise.all([
        loadTilemap(terrainTileset.path, terrainTileset.tileSize, terrainTileset.padding ?? 0),
        loadTilemap(objectTileset.path, objectTileset.tileSize, objectTileset.padding ?? 0)
    ]);

    const terrainLayer = new Container();
    renderLayer(definition.terrain, terrainLayer, terrainTiles.getTile, terrainTileset.columns, false);

    const objectLayer = new Container();
    renderLayer(definition.objects, objectLayer, objectTiles.getTile, objectTileset.columns, true);

    const gridGraphics = options.showGrid ? drawGrid(definition) : undefined;
    const collisionGrid = buildCollisionGrid(definition);

    const isBlocked = (gridX: number, gridY: number) => {
        if (gridY < 0 || gridY >= definition.size.height) return true;
        if (gridX < 0 || gridX >= definition.size.width) return true;
        return collisionGrid[gridY]?.[gridX] ?? true;
    };

    const destroy = () => {
        terrainLayer.destroy({ children: true });
        objectLayer.destroy({ children: true });
        gridGraphics?.destroy({ children: true });
    };

    return {
        layers: {
            terrain: terrainLayer,
            objects: objectLayer,
            grid: gridGraphics
        },
        isBlocked,
        destroy
    };
}

function renderLayer(
    data: number[][],
    layer: Container,
    getTile: (col: number, row: number) => Texture,
    columns: number,
    skipEmpty: boolean
) {
    for (let row = 0; row < data.length; row++) {
        for (let col = 0; col < data[row].length; col++) {
            const tileIndex = data[row]?.[col] ?? 0;
            if (skipEmpty && tileIndex === 0) continue;

            const tileRow = Math.floor(tileIndex / columns);
            const tileCol = tileIndex % columns;
            const tileTexture = getTile(tileCol, tileRow);

            const tileSprite = new Sprite(tileTexture);
            tileSprite.x = col * GRID_SIZE;
            tileSprite.y = row * GRID_SIZE;
            tileSprite.scale.set(TILE_SCALE);
            layer.addChild(tileSprite);
        }
    }
}

function drawGrid(definition: MapDefinition): Graphics {
    const gridGraphics = new Graphics();
    gridGraphics.lineStyle(1, 0x000000, 0.3);

    for (let col = 0; col <= definition.size.width; col++) {
        gridGraphics.moveTo(col * GRID_SIZE, 0);
        gridGraphics.lineTo(col * GRID_SIZE, definition.size.height * GRID_SIZE);
    }

    for (let row = 0; row <= definition.size.height; row++) {
        gridGraphics.moveTo(0, row * GRID_SIZE);
        gridGraphics.lineTo(definition.size.width * GRID_SIZE, row * GRID_SIZE);
    }

    gridGraphics.stroke();
    return gridGraphics;
}

function buildCollisionGrid(definition: MapDefinition): boolean[][] {
    const { terrain, objects, size, blockingTerrainIds, blockingObjectIds } = definition;
    const collision: boolean[][] = [];

    for (let row = 0; row < size.height; row++) {
        const rowInfo: boolean[] = [];
        for (let col = 0; col < size.width; col++) {
            const terrainValue = terrain[row]?.[col] ?? 0;
            const objectValue = objects[row]?.[col] ?? 0;

            const hasBlockingTerrain = blockingTerrainIds.includes(terrainValue);
            const objectRules = blockingObjectIds ?? null;
            const hasBlockingObject = objectRules ? objectRules.includes(objectValue) : objectValue !== 0;

            rowInfo.push(hasBlockingTerrain || hasBlockingObject);
        }
        collision.push(rowInfo);
    }

    return collision;
}
