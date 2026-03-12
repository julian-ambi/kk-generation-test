# 平面図 壁面積ビューア

部屋・壁・ドアマスク JSON から各部屋の床面積・周長・壁面積を算出し、平面図と一覧表で可視化する Web アプリ。

## 環境セットアップ

**必要なもの**

- Node.js 18 以上
- pnpm

**インストールと起動**

```bash
pnpm install
pnpm dev        # 開発サーバー起動 → http://localhost:3000
```

**その他コマンド**

```bash
pnpm build      # 本番ビルド
pnpm start      # 本番サーバー起動
pnpm lint       # ESLint 実行
```

## 技術スタック

- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS v4** (PostCSS 経由)

## 言語切り替え（i18n）

画面右上のトグルボタンで **日本語 / English** を切り替えられる。

- `lib/translations.ts` — 全 UI 文字列の翻訳定義（`ja` / `en`）
- `lib/i18n-context.tsx` — `I18nProvider` と `useTranslation()` フック
- `document.documentElement.lang` はロケール変更に追従して自動更新される

## 入力データ形式

`部屋・壁・ドアマスク.json` 形式のファイルを受け付ける。

```ts
{
  contours: Contour[];     // 部屋・壁・ドアの輪郭リスト
  image_data: {
    base64: string;        // 平面図画像（Base64）
    mime_type: string;
  };
  image_width: number;     // 画像サイズ（px）
  image_height: number;
}
```

各 `Contour` の種別は以下のフィールドで判別する。

| 種別 | `isLine` | `label_id` | `room_name` |
|------|----------|------------|-------------|
| 部屋 | `false` / `null` | — | 非 null |
| 壁   | `true` | `2` | — |
| ドア | `true` | `3` | — |

## 設計とアルゴリズム

### スケール変換

JSON 内の座標はピクセル単位。物理寸法への変換係数は仕様より固定値を使用する。

```
96.7 px = 1.365 m
→ PX_PER_METER = 96.7 / 1.365 ≈ 70.81 px/m
```

### 壁面積の算出

壁面積は「各部屋の辺に隣接する壁・ドアの長さ」に天井高を掛けて求める。
ドア開口部は高さ 2.0 m を差し引いた残り (0.4 m) のみ壁として計上する。

```
壁面積 = Σ(壁隣接辺) × 2.4m + Σ(ドア隣接辺) × (2.4 - 2.0)m
```

定数:

- 天井高: **2.4 m**
- ドア高: **2.0 m**

### 辺の隣接判定（collinearOverlap）

部屋ポリゴンの各辺 A→B に対し、壁・ドアの各辺 C→D が「同一直線上にあり、かつ重なっている」かどうかを以下の手順で判定する。

1. **平行性チェック**
   両辺の単位ベクトルの内積の絶対値が 0.97 以上（≒ 14° 以内）でなければスキップ。

2. **垂直距離チェック**
   2D 外積で C から直線 A-B への垂直距離を計算し、10 px を超えればスキップ。

3. **重複区間の計算**
   C・D を A→B 軸へ射影し、区間 [0, |AB|] との交差長さを返す。

壁・ドアが複数の頂点を持つポリラインの場合は、隣接頂点ペアごとに上記を繰り返して合算する。

### クリック判定（isPointInPolygon）

平面図キャンバス上のクリック座標を画像座標系に逆変換し、各部屋ポリゴンに対してレイキャスティング法（偶奇規則）で点の内外判定を行う。

### Canvas レンダリング

- コンテナの `ResizeObserver` でキャンバスサイズを追従し、常にアスペクト比を保って中央に描画する。
- HiDPI 環境のクリック座標ズレを防ぐため、`canvas.width / rect.width` で補正してから座標変換する。

## ファイル構成

```
app/
  layout.tsx          ルートレイアウト・メタデータ
  page.tsx            メインページ（状態管理・レイアウト）
  globals.css         グローバルスタイル
components/
  FileUpload.tsx      ファイルのドラッグ&ドロップ・バリデーション
  FloorPlanViewer.tsx Canvas による平面図の描画・クリック選択
  RoomTable.tsx       部屋別面積一覧表・合計行
lib/
  types.ts            型定義
  geometry.ts         collinearOverlap（辺の重複計算）
  calculations.ts     面積・壁面積の算出ロジック
  translations.ts     UI 文字列の翻訳定義（ja / en）
  i18n-context.tsx    I18nProvider と useTranslation フック
```
