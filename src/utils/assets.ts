import { Application, Container, Sprite, Assets, Texture, Rectangle } from 'pixi.js';

/**
 * 載入並切片 tilemap 圖片
 * @param path - 圖片路徑
 * @param tileSize - 每個 tile 的尺寸（像素）
 * @returns 包含 getTile 和 getFrames 函數的物件
 * @example
 * ```ts
 * const { getTile, getFrames } = await loadTilemap('/assets/character.png', 32);
 * const frame = getTile(0, 0); // 取得第 0 行第 0 列的 tile
 * const walkFrames = getFrames(0, 4, 0); // 取得第 0 行第 0-3 列的 tiles
 * ```
 */
export const loadTilemap = async (path: string, tileSize: number, padding: number = 0) => {
    const texture = await Assets.load(path);
    texture.source.scaleMode = 'nearest'; // 避免放大模糊

    // 返回切片函數
    const getTile = (col: number, row: number) => {
        return new Texture({
            source: texture.source,
            frame: new Rectangle(col * (tileSize + padding), row * (tileSize + padding), tileSize, tileSize)
        });
    };

    // 返回取得一系列幀的函數
    const getFrames = (startCol: number, endCol: number, row: number) => {
        const frames: Texture[] = [];
        for (let i = startCol; i < endCol; i++) {
            frames.push(getTile(i, row));
        }
        return frames;
    };

    return { getTile, getFrames };
};

/**
 * 動畫角色選項介面
 */
interface AnimatedCharacterOptions {
    /** 動畫幀的 Texture 陣列 */
    frames: Texture[];
    /** 角色的 X 座標 */
    x: number;
    /** 角色的 Y 座標 */
    y: number;
    /** 角色的縮放倍數 */
    scale: number;
    /** 動畫速度（每幾個渲染幀切換一次圖片，數字越大越慢） */
    speed: number;
}

/**
 * 建立帶動畫的角色 sprite
 * @param container - 要添加角色的容器
 * @param app - Pixi Application 實例
 * @param options - 動畫角色選項
 * @returns 包含 sprite 和 ticker 函數的物件
 * @example
 * ```ts
 * const { sprite, ticker } = createAnimatedCharacter(container, app, {
 *   frames: walkFrames,
 *   x: 100,
 *   y: 50,
 *   scale: 4,
 *   speed: 15
 * });
 * ```
 */
export const createAnimatedCharacter = (
    container: Container,
    app: Application,
    options: AnimatedCharacterOptions
) => {
    const { frames, x, y, scale, speed } = options;

    // 建立 sprite
    const sprite = new Sprite(frames[0]);
    sprite.x = x;
    sprite.y = y;
    sprite.scale.set(scale);
    container.addChild(sprite);

    // 動畫控制變數
    let currentFrame = 0;
    let frameCounter = 0;

    // 添加動畫更新
    const ticker = () => {
        frameCounter++;
        if (frameCounter >= speed) {
            frameCounter = 0;
            currentFrame = (currentFrame + 1) % frames.length;
            sprite.texture = frames[currentFrame];
        }
    };

    app.ticker.add(ticker);

    return { sprite, ticker };
};