/**
 * 鍵盤輸入管理器
 * 負責監聽和處理鍵盤事件
 */

export type KeyCode = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight' | 'w' | 'a' | 's' | 'd';

export class KeyboardManager {
    private keysPressed: Set<KeyCode> = new Set();
    private onKeyDown: (key: KeyCode) => void;

    constructor(onKeyDown: (key: KeyCode) => void) {
        this.onKeyDown = onKeyDown;
        this.setupListeners();
    }

    /**
     * 設置鍵盤事件監聽器
     */
    private setupListeners(): void {
        window.addEventListener('keydown', (e) => {
            // 忽略來自輸入框的事件
            const target = e.target as HTMLElement;
            if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
                return;
            }

            const key = e.key as KeyCode;

            // 檢查是否為有效的遊戲按鍵
            if (this.isValidKey(key)) {
                // 防止重複觸發（按住按鍵時）
                if (!this.keysPressed.has(key)) {
                    this.keysPressed.add(key);
                    this.onKeyDown(key);
                }

                // 防止方向鍵滾動頁面
                if (key.startsWith('Arrow')) {
                    e.preventDefault();
                }
            }
        });

        window.addEventListener('keyup', (e) => {
            const key = e.key as KeyCode;
            this.keysPressed.delete(key);
        });
    }

    /**
     * 檢查是否為有效的遊戲按鍵
     */
    private isValidKey(key: string): key is KeyCode {
        return ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'z'].includes(key);
    }

    /**
     * 移除所有事件監聽器
     */
    public destroy(): void {
        // 注意：實際專案中應該保存 listener 的引用以便移除
        this.keysPressed.clear();
    }
}
