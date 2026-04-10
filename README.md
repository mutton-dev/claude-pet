# claude-pet 🥚

Claude Code のステータスバーに住む、たまごっち/デジモン風バーチャルペット。

```
████ ██████ ████  ルーク Lv.3 ♥♥♥♡♡
███▀▀▀▀██▀▀▀▀███  🍖OK 🎮Happy
▀▀██████████████  [████████░░] →MAX
```

## 特徴

- **常駐表示**: Claude Code のステータスバーにペットが3行で表示
- **8種族**: ユーザーIDから自動決定（ドラゴン・スライム・ゴーレム・フェニックス・フェアリー・メカ・ゴースト・ネコ）
- **6段階の成長**: 卵 → baby → child → teen → adult → perfect
- **進化分岐**: Care Miss数・しつけ度・ログ活動量でA/B/Cランクに分岐
- **感情アニメ**: 空腹・幸福度・病気・睡眠に応じた表情変化
- **お世話アラート**: プロンプト入力時に空腹・孤独などを通知

## 必要環境

- [Claude Code](https://claude.ai/code) インストール済み
- [Bun](https://bun.sh) v1.0+
- [jq](https://jqlang.github.io/jq/)

## インストール

```bash
git clone https://github.com/yourname/claude-pet
cd claude-pet
bash install.sh
```

インストーラーが以下を自動設定します:

1. `~/.claude/pet/` にファイルを配置
2. `~/.claude/settings.json` に statusLine と UserPromptSubmit フックを追記
3. `~/.claude/commands/pet/` にスラッシュコマンドを配置

その後 **Claude Code を再起動** するとステータスバーにペットが現れます。

## コマンド

| コマンド | 説明 |
|---------|------|
| `/pet:feed` | ごはんをあげる |
| `/pet:play` | 遊ぶ |
| `/pet:status` | 詳細ステータスを表示 |
| `/pet:name <名前>` | 名前を変更 |
| `/pet:cure` | 薬をあげる（病気時） |
| `/pet:discipline` | しつける |
| `/pet:lights` | 電気を消す / つける（就寝） |
| `/pet:restart` | 新しい卵から始める |
| `/pet:log-access` | ログアクセス許可の確認・変更 |

## 成長・進化

```
卵（1時間）→ baby → child(A/B/C) → teen(A/B/C) → adult(A/B/C) → perfect
```

- **A/B/Cランク**: Care Missが少ないほど良いランクに進化
- **perfect**: 全ランクA + Care Miss 0 + ログアクセス許可が条件
- **ログ活動量**: `~/.claude/stats-cache.json` を許可した場合、活動頻度・多様性・セッション長が進化に影響

## 種族一覧

| 種族 | 属性 | 起床 | 就寝 | カラー |
|------|------|------|------|--------|
| ドラゴン | 火 | 7時 | 22時 | 赤 |
| スライム | 水 | 9時 | 23時 | 青 |
| ゴーレム | 地 | 6時 | 21時 | 黄 |
| フェニックス | 光 | 5時 | 20時 | 白 |
| フェアリー | 風 | 8時 | 22時 | 緑 |
| メカ | 雷 | なし | なし | シアン |
| ゴースト | 闇 | 22時 | 8時 | マゼンタ |
| ネコ | 自然 | 10時 | 1時 | 茶 |

種族はユーザーIDのSHA-256ハッシュから自動決定されます。

## アンインストール

```bash
bash ~/.claude/pet/../uninstall.sh
```

settings.json を元の状態に戻し、インストールしたファイルをすべて削除します。

## 新しい進化形態の追加（開発者向け）

スプライトと進化パスはレジストリパターンで管理されているため、コアロジックの変更不要です。

```typescript
// 1. スプライトを登録
registerSprite("dragon_child_A", {
  idle: [["..##..", ...], ["..##..", ...]],
})

// 2. 進化パスを登録
registerEvolution({
  from: "dragon_baby",
  to: "dragon_child_A",
  condition: (s) => s.careMisses.total <= 2 && /* ... */,
  priority: 3,
})
```
