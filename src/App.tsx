// src/App.tsx
import { useEffect, useRef, useState } from 'react';
import { Application, Container } from 'pixi.js';
import { loadTilemap } from './utils/assets';
import { Character } from './utils/Character';
import { CharacterController } from './utils/CharacterController';
import { KeyboardManager } from './utils/KeyboardManager';
import { CHARACTER_SCALE, GRID_SIZE, MAP_DEFINITION, BASE_TILESET, mapSize } from './utils/gameConfig';
import { CHARACTER_DIR } from './utils/constant';
import { Direction } from './utils/direction';
import { type MapSystem, createMapSystem } from './utils/map';

const App = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const appRef = useRef<Application | null>(null);
    const characterRef = useRef<Character | null>(null);
    const keyboardRef = useRef<KeyboardManager | null>(null);
    const mapSystemRef = useRef<MapSystem | null>(null);
    const controllerRef = useRef<CharacterController | null>(null);
    const [characterPos, setCharacterPos] = useState({ x: 1, y: 1 });
    const [jsonInput, setJsonInput] = useState('');
    const [commandLog, setCommandLog] = useState<string[]>([]);
    const [showCommandPanel, setShowCommandPanel] = useState(true);

    // 處理 JSON 指令
    const handleJsonCommand = () => {
        if (!jsonInput.trim()) return;
        
        try {
            const command = JSON.parse(jsonInput);
            
            // 如果沒有指定 characterId，預設為 player-1
            if (!command.characterId) {
                command.characterId = 'player-1';
            }
            
            const controller = controllerRef.current;
            if (controller) {
                controller.dispatch(command);
                setCommandLog(prev => [...prev.slice(-4), `✅ ${jsonInput}`]);
            } else {
                setCommandLog(prev => [...prev.slice(-4), `❌ Controller 未初始化`]);
            }
        } catch (e) {
            setCommandLog(prev => [...prev.slice(-4), `❌ JSON 格式錯誤: ${jsonInput}`]);
        }
        
        setJsonInput('');
    };

    // 快捷指令按鈕
    const quickCommands = [
        { label: '⬆️ 上', cmd: { action: 'move', direction: 'UP' } },
        { label: '⬇️ 下', cmd: { action: 'move', direction: 'DOWN' } },
        { label: '⬅️ 左', cmd: { action: 'move', direction: 'LEFT' } },
        { label: '➡️ 右', cmd: { action: 'move', direction: 'RIGHT' } },
        { label: '⚔️ 攻擊', cmd: { action: 'attack' } },
    ];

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

            const characterLayer = new Container();
            characterLayer.x = 0;
            characterLayer.y = 0;
            app.stage.addChild(characterLayer);
            
            // 格線放在最上層，避免遮擋角色
            if (mapSystem.layers.grid) {
                app.stage.addChild(mapSystem.layers.grid);
            }

            // 📦 步驟 3: 載入角色 spritesheet
            const { getFrames: getCharacterFrames } = await loadTilemap('/assets/character/Human-Soldier-Red.png', 32);

            // 🚶 步驟 5: 建立角色動畫（四個方向的行走動畫）
            // 角色 spritesheet 結構: 每行代表一個方向，每列代表一個動畫幀
            const characterAnimations = {
                "IDLE_DOWN": getCharacterFrames(0, 2, CHARACTER_DIR.DOWN),
                "IDLE_LEFT": getCharacterFrames(0, 2, CHARACTER_DIR.LEFT),
                "IDLE_RIGHT": getCharacterFrames(0, 2, CHARACTER_DIR.RIGHT),
                "IDLE_UP": getCharacterFrames(0, 2, CHARACTER_DIR.UP),
                [Direction.DOWN]: getCharacterFrames(2, 5, CHARACTER_DIR.DOWN),   // 第 0 行：向下
                [Direction.LEFT]: getCharacterFrames(2, 5, CHARACTER_DIR.LEFT),   // 第 1 行：向左
                [Direction.RIGHT]: getCharacterFrames(2, 5, CHARACTER_DIR.RIGHT),  // 第 2 行：向右
                [Direction.UP]: getCharacterFrames(2, 5, CHARACTER_DIR.UP),     // 第 3 行：向上
                "ATTACK_DOWN": getCharacterFrames(5, 9, CHARACTER_DIR.DOWN),
                "ATTACK_LEFT": getCharacterFrames(5, 9, CHARACTER_DIR.LEFT),
                "ATTACK_RIGHT": getCharacterFrames(5, 9, CHARACTER_DIR.RIGHT),
                "ATTACK_UP": getCharacterFrames(5, 9, CHARACTER_DIR.UP),
            };

            // 🎯 步驟 6: 建立可控制的角色（起始位置：格子座標 1, 1）
            const controller = new CharacterController();
            controllerRef.current = controller;

            const player = new Character({
                id: 'player-1',
                container: characterLayer,
                app,
                animations: characterAnimations,
                startGridX: 1,
                startGridY: 1,
                scale: CHARACTER_SCALE,
                mapWidth: mapSize.width,
                mapHeight: mapSize.height,
                isBlocked: mapSystem.isBlocked
            });
            controller.register(player);
            characterRef.current = player;

            // 📊 更新角色座標顯示
            app.ticker.add(() => {
                if (characterRef.current) {
                    const pos = characterRef.current.getGridPosition();
                    setCharacterPos(pos);
                }
            });

            // ⌨️ 步驟 7: 設置鍵盤控制
            const keyboard = new KeyboardManager((key) => {
                const controller = controllerRef.current;
                if (!controller) return;

                switch (key) {
                    case 'ArrowUp':
                    case 'w':
                        controller.dispatch({ characterId: 'player-1', action: 'move', direction: Direction.UP });
                        break;
                    case 'ArrowDown':
                    case 's':
                        controller.dispatch({ characterId: 'player-1', action: 'move', direction: Direction.DOWN });
                        break;
                    case 'ArrowLeft':
                    case 'a':
                        controller.dispatch({ characterId: 'player-1', action: 'move', direction: Direction.LEFT });
                        break;
                    case 'ArrowRight':
                    case 'd':
                        controller.dispatch({ characterId: 'player-1', action: 'move', direction: Direction.RIGHT });
                        break;
                    case 'z': // 空格鍵攻擊
                        controller.dispatch({ characterId: 'player-1', action: 'attack' });
                        break;
                    default:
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
            controllerRef.current?.destroy();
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
                <p style={{ margin: 5 }}>空格鍵: 攻擊</p>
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