# Tileset 素材說明

請在此目錄放置您的 16x16 tileset 素材圖片。

## 預期檔案

- `tileset.png` - 主要地形 tileset（16x16 像素的 tiles）

## Tileset 配置

遊戲預設會從 tileset 中按照以下索引讀取對應的地形：

| 索引 | 地形類型 | 說明 |
|------|---------|------|
| 0 | GRASS | 草地（可通行） |
| 1-2 | GRASS_VARIANT | 草地變體 |
| 16 | WATER | 水域（不可通行） |
| 32 | TREE | 樹木（掩體，可破壞） |
| 48 | ROCK | 岩石（掩體，不可破壞） |
| 64 | WALL | 牆壁（掩體，可破壞） |
| 80 | SAND | 沙地（可通行） |
| 96 | BUSH | 灌木（可通行，可隱藏） |
| 112 | CHEST | 寶箱（可互動） |
| 128 | DESTROYED | 已破壞的地形 |

## 如果沒有 tileset

如果沒有提供 tileset.png，遊戲會自動生成彩色方塊作為預設紋理。

## 建議的 tileset 格式

- 圖片大小：256x256 像素（16x16 的 tiles，每個 tile 16x16 像素）
- 格式：PNG（支援透明度）
- 色彩模式：RGBA

## 免費資源

您可以從以下網站取得免費的 tileset：

- [OpenGameArt.org](https://opengameart.org/)
- [Itch.io](https://itch.io/game-assets/free/tag-tileset)
- [Kenney.nl](https://kenney.nl/assets)
