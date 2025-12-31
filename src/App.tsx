// src/App.tsx
import { useEffect, useRef, useState } from 'react';
import { Application, Container } from 'pixi.js';
import { loadTilemap } from './utils/assets';
import { Character, Direction } from './utils/Character';
import { KeyboardManager } from './utils/KeyboardManager';
import { CHARACTER_SCALE, GRID_SIZE, MAP_DEFINITION, BASE_TILESET, mapSize } from './utils/gameConfig';
import { CHARACTER_DIR } from './utils/constant';
import { type MapSystem, createMapSystem } from './utils/map';

const App = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const appRef = useRef<Application | null>(null);
    const characterRef = useRef<Character | null>(null);
    const keyboardRef = useRef<KeyboardManager | null>(null);
    const mapSystemRef = useRef<MapSystem | null>(null);
    const [characterPos, setCharacterPos] = useState({ x: 1, y: 1 });

    useEffect(() => {
        if (!canvasRef.current) return;

        const initPixi = async () => {
            // 🎮 步驟 1: 建立 Pixi Application
            const app = new Application();
            await app.init({
                canvas: canvasRef.current!,
                width: mapSize.width * GRID_SIZE,
                height: mapSize.height * GRID_SIZE,
                backgroundColor: 0x1099bb,
            });

            appRef.current = app;

            // 🗺️ 步驟 2: 建立地圖系統（地圖層 + 物件層 + 格線）
            const mapSystem = await createMapSystem(
                MAP_DEFINITION,
                { terrain: BASE_TILESET },
                { showGrid: true }
            );
            mapSystemRef.current = mapSystem;
            app.stage.addChild(mapSystem.layers.terrain);
            app.stage.addChild(mapSystem.layers.objects);
            if (mapSystem.layers.grid) {
                app.stage.addChild(mapSystem.layers.grid);
            }

            const characterLayer = new Container();
            characterLayer.x = 0;
            characterLayer.y = 0;
            app.stage.addChild(characterLayer);

            // 📦 步驟 3: 載入角色 spritesheet
            const { getFrames: getCharacterFrames } = await loadTilemap('/assets/character/Human-Soldier-Red.png', 32);

            // 🚶 步驟 5: 建立角色動畫（四個方向的行走動畫）
            // 角色 spritesheet 結構: 每行代表一個方向，每列代表一個動畫幀
            const characterAnimations = {
                [Direction.DOWN]: getCharacterFrames(0, 3, CHARACTER_DIR.DOWN),   // 第 0 行：向下
                [Direction.LEFT]: getCharacterFrames(0, 3, CHARACTER_DIR.LEFT),   // 第 1 行：向左
                [Direction.RIGHT]: getCharacterFrames(0, 3, CHARACTER_DIR.RIGHT),  // 第 2 行：向右
                [Direction.UP]: getCharacterFrames(0, 3, CHARACTER_DIR.UP),     // 第 3 行：向上
            };

            // 🎯 步驟 6: 建立可控制的角色（起始位置：格子座標 1, 1）
            const character = new Character(
                characterLayer,
                app,
                characterAnimations,
                1,
                1,
                CHARACTER_SCALE,
                mapSize.width,
                mapSize.height,
                mapSystem.isBlocked
            );
            characterRef.current = character;

            // 📊 更新角色座標顯示
            app.ticker.add(() => {
                if (characterRef.current) {
                    const pos = characterRef.current.getGridPosition();
                    setCharacterPos(pos);
                }
            });

            // ⌨️ 步驟 7: 設置鍵盤控制
            const keyboard = new KeyboardManager((key) => {
                // 將按鍵映射到移動方向
                switch (key) {
                    case 'ArrowUp':
                    case 'w':
                        character.move(Direction.UP);
                        break;
                    case 'ArrowDown':
                    case 's':
                        character.move(Direction.DOWN);
                        break;
                    case 'ArrowLeft':
                    case 'a':
                        character.move(Direction.LEFT);
                        break;
                    case 'ArrowRight':
                    case 'd':
                        character.move(Direction.RIGHT);
                        break;
                }
            });
            keyboardRef.current = keyboard;

            console.log('🎮 遊戲已啟動！使用方向鍵或 WASD 移動角色');
        };

        initPixi();

        // 清理函數
        return () => {
            characterRef.current?.destroy();
            keyboardRef.current?.destroy();
            mapSystemRef.current?.destroy();
            appRef.current?.destroy(true, { children: true });
        };
    }, []);

    return (
        <div style={{ position: 'relative' }}>
            <canvas ref={canvasRef} />
            <div style={{
                position: 'absolute',
                top: 10,
                left: 10,
                background: 'rgba(0,0,0,0.7)',
                color: 'white',
                padding: '10px',
                borderRadius: '5px',
                fontFamily: 'monospace'
            }}>
                <h3 style={{ margin: '0 0 10px 0' }}>🎮 操作說明</h3>
                <p style={{ margin: 5 }}>方向鍵 或 WASD: 移動角色</p>
                <div style={{ marginTop: 15, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.3)' }}>
                    <p style={{ margin: 5, fontWeight: 'bold', color: '#4AF626' }}>
                        📍 角色座標: ({characterPos.x}, {characterPos.y})
                    </p>
                </div>
            </div>
        </div>
    );
};

export default App;