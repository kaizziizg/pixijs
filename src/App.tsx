// src/App.tsx
import { useEffect, useRef } from 'react';
import { Application, Container, Sprite } from 'pixi.js';
import { createAnimatedCharacter, loadTilemap } from './utils/assets';



const App = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const appRef = useRef<Application | null>(null);

    useEffect(() => {
        if (!canvasRef.current) return;

        const initPixi = async () => {
            // 建立 Pixi Application
            const app = new Application();
            await app.init({
                canvas: canvasRef.current!,
                width: 800,
                height: 600,
                backgroundColor: 0x1099bb,
            });

            appRef.current = app;

            // 建立容器 - 先建立地圖層，再建立角色層（圖層順序很重要）
            const MapLayer = new Container();
            MapLayer.x = 100;
            MapLayer.y = 100;
            app.stage.addChild(MapLayer);

            const characterLayer = new Container();
            characterLayer.x = 100;
            characterLayer.y = 100;
            app.stage.addChild(characterLayer);

            // 使用函數載入 tilemap
            const { getFrames: getCharacterFrames } = await loadTilemap('/assets/character/Human-Soldier-Red.png', 32);
            const { getTile } = await loadTilemap('/assets/tilemap/base/tilemap.png', 16, 1);
            function createTilemapLayer() {
                const map = [
                    [0, 0, 0, 0, 0, 0, 0],
                    [1, 1, 1, 1, 1, 1, 1],
                    [0, 0, 0, 1, 1, 0, 1],
                    [0, 1, 1, 0, 0, 1, 0],
                ]
                const tileScale = 4; // 放大 tiles 以便觀看
                for (let row = 0; row < map.length; row++) {
                    for (let col = 0; col < map[row].length; col++) {
                        const tileIndex = map[row][col];
                        const tileTexture = getTile(tileIndex, 0);
                        const tileSprite = new Sprite(tileTexture);
                        tileSprite.x = col * 16 * tileScale;
                        tileSprite.y = row * 16 * tileScale;
                        tileSprite.scale.set(tileScale);
                        MapLayer.addChild(tileSprite);
                    }
                }
            }
            createTilemapLayer();

            // 取得動畫幀
            const idleFrames = getCharacterFrames(0, 2, 0);  // 第 0 行，第 0-1 列
            const walkFrames = getCharacterFrames(2, 5, 0);  // 第 0 行，第 2-4 列
            const attackFrames = getCharacterFrames(6, 9, 0);  // 第 0 行，第 6-8 列

            // 建立動畫角色
            createAnimatedCharacter(characterLayer, app, {
                frames: idleFrames,
                x: 0,
                y: 50,
                scale: 4,
                speed: 15
            });

            createAnimatedCharacter(characterLayer, app, {
                frames: walkFrames,
                x: 150,
                y: 50,
                scale: 4,
                speed: 15
            });
            createAnimatedCharacter(characterLayer, app, {
                frames: attackFrames,
                x: 300,
                y: 50,
                scale: 4,
                speed: 15
            });
        };

        initPixi();

        return () => {
            appRef.current?.destroy(true, { children: true });
        };
    }, []);

    return <canvas ref={canvasRef} />;
};

export default App;