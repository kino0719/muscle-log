# 🚀 MUSCLE LOG - デプロイガイド

このガイドでは、MUSCLE LOGを本番環境にデプロイする手順を説明します。

---

## 🎯 推奨デプロイ方法

### 方法1: GitHub Pages（最も簡単、無料）⭐ 推奨
### 方法2: Netlify（無料、高速）
### 方法3: Vercel（無料、高速）

---

## 📦 方法1: GitHub Pages（推奨）

### ステップ1: GitHubアカウントを作成（既にある場合はスキップ）
1. https://github.com にアクセス
2. 「Sign up」をクリック
3. メールアドレス、パスワード、ユーザー名を入力
4. アカウントを作成

### ステップ2: 新しいリポジトリを作成
1. GitHubにログイン
2. 右上の「+」ボタンをクリック → 「New repository」を選択
3. リポジトリ設定:
   - **Repository name**: `muscle-log` （または任意の名前）
   - **Description**: `💪 筋トレ記録 & Gemini連携アプリ`
   - **Public** を選択（無料でGitHub Pagesを使用するため）
   - **Add a README file** はチェック❌（既にREADME.mdがあるため）
4. 「Create repository」をクリック

### ステップ3: プロジェクトファイルをアップロード

#### オプションA: Webインターフェースでアップロード（初心者向け）

1. 作成したリポジトリのページで「Add file」→「Upload files」をクリック
2. 以下のファイルをすべてドラッグ&ドロップ:
   ```
   ✅ index.html
   ✅ styles.css
   ✅ app.js
   ✅ service-worker.js
   ✅ manifest.json
   ✅ README.md
   ✅ CHANGELOG.md
   ✅ TEST_REPORT.md
   ✅ QUICK_TEST_GUIDE.md
   ✅ FINAL_SUMMARY.md
   ✅ DEPLOYMENT_GUIDE.md
   ✅ GEM_SETUP_GUIDE.md
   ✅ TROUBLESHOOTING.md
   ✅ HOW_TO_RESET.md
   ✅ QUICK_FIX.md
   ✅ SAMPLE_DATA_GUIDE.md
   ✅ seed-data.js
   ```
3. 「icons」フォルダも同様にアップロード:
   - 「Add file」→「Create new file」
   - ファイル名に `icons/` と入力（フォルダが作成される）
   - キャンセルして、「Upload files」から `icons/icon-192.png` と `icons/icon-512.png` をアップロード
4. コミットメッセージ: `Initial commit: MUSCLE LOG v3.8.1`
5. 「Commit changes」をクリック

#### オプションB: Git コマンドライン（上級者向け）

```bash
# 1. ローカルでGitを初期化
git init

# 2. すべてのファイルを追加
git add .

# 3. コミット
git commit -m "Initial commit: MUSCLE LOG v3.8.1"

# 4. GitHubリポジトリをリモートとして追加（URLは自分のリポジトリのURLに変更）
git remote add origin https://github.com/YOUR_USERNAME/muscle-log.git

# 5. mainブランチにプッシュ
git branch -M main
git push -u origin main
```

### ステップ4: GitHub Pagesを有効化

1. リポジトリのページで「Settings」タブをクリック
2. 左サイドバーの「Pages」をクリック
3. 「Source」セクション:
   - **Branch**: `main` を選択
   - **Folder**: `/ (root)` を選択
4. 「Save」をクリック
5. 数分待つ...（通常1～3分）
6. ページをリフレッシュすると、デプロイ完了のメッセージと **URLが表示されます**！

### ステップ5: 公開URLにアクセス

あなたのMUSCLE LOGのURLは以下の形式になります：
```
https://YOUR_USERNAME.github.io/muscle-log/
```

例: `https://johndoe.github.io/muscle-log/`

🎉 **おめでとうございます！デプロイ完了です！**

---

## 📦 方法2: Netlify

### ステップ1: Netlifyアカウントを作成
1. https://www.netlify.com にアクセス
2. 「Sign up」をクリック
3. GitHubアカウントでサインアップ（推奨）

### ステップ2: 新しいサイトをデプロイ

#### オプションA: ドラッグ&ドロップ（最も簡単）

1. Netlifyダッシュボードで「Add new site」→「Deploy manually」をクリック
2. プロジェクトフォルダ全体をドラッグ&ドロップ
3. 自動的にデプロイが開始されます
4. 数秒～1分で完了
5. ランダムなURL（例: `random-name-123.netlify.app`）が生成されます

#### オプションB: Gitから自動デプロイ

1. 先にGitHubにコードをプッシュ（方法1のステップ3を参照）
2. Netlifyダッシュボードで「Add new site」→「Import an existing project」をクリック
3. 「GitHub」を選択
4. リポジトリを選択
5. ビルド設定はデフォルトのまま（静的サイトなので設定不要）
6. 「Deploy site」をクリック
7. 自動的にデプロイされます

### ステップ3: カスタムドメイン設定（オプション）

1. サイトの「Site settings」をクリック
2. 「Domain management」→「Add custom domain」
3. 独自ドメインを設定できます

🎉 **デプロイ完了！**

---

## 📦 方法3: Vercel

### ステップ1: Vercelアカウントを作成
1. https://vercel.com にアクセス
2. 「Sign up」をクリック
3. GitHubアカウントでサインアップ（推奨）

### ステップ2: 新しいプロジェクトをデプロイ

1. 先にGitHubにコードをプッシュ（方法1のステップ3を参照）
2. Vercelダッシュボードで「Add New」→「Project」をクリック
3. 「Import Git Repository」でGitHubリポジトリを選択
4. プロジェクト設定:
   - **Framework Preset**: `Other` を選択
   - **Build Command**: 空白のまま（静的サイト）
   - **Output Directory**: 空白のまま
5. 「Deploy」をクリック
6. 数秒～1分で完了
7. URLが生成されます（例: `muscle-log.vercel.app`）

🎉 **デプロイ完了！**

---

## 🔧 デプロイ後の設定

### PWAとして動作させるための確認

デプロイ後、以下を確認してください：

#### 1. HTTPSで配信されているか確認
- ✅ GitHub Pages: 自動的にHTTPS
- ✅ Netlify: 自動的にHTTPS
- ✅ Vercel: 自動的にHTTPS

#### 2. Service Workerが登録されているか確認
1. ブラウザでサイトを開く
2. F12でデベロッパーツールを開く
3. 「Application」タブ → 「Service Workers」
4. Service Workerが登録されていることを確認

#### 3. PWAとしてインストール可能か確認

**デスクトップ（Chrome）:**
1. サイトを開く
2. アドレスバーの右側に「インストール」ボタンが表示される
3. クリックしてインストール

**モバイル（iOS Safari）:**
1. Safariでサイトを開く
2. 共有ボタンをタップ
3. 「ホーム画面に追加」をタップ
4. アプリアイコンがホーム画面に追加される

**モバイル（Android Chrome）:**
1. Chromeでサイトを開く
2. メニュー（⋮）→「ホーム画面に追加」
3. アプリアイコンがホーム画面に追加される

---

## 📱 スマホでの使用方法

### iOS（iPhone/iPad）
1. SafariでデプロイしたURLを開く
2. 共有ボタン（□↑）をタップ
3. 「ホーム画面に追加」をタップ
4. 「追加」をタップ
5. ホーム画面に「MUSCLE LOG」アイコンが表示されます
6. アイコンをタップしてアプリとして起動！

### Android
1. ChromeでデプロイしたURLを開く
2. メニュー（⋮）→「アプリをインストール」または「ホーム画面に追加」
3. 「インストール」をタップ
4. ホーム画面に「MUSCLE LOG」アイコンが表示されます
5. アイコンをタップしてアプリとして起動！

---

## 🧪 デプロイ後のテスト

デプロイが完了したら、以下をテストしてください：

### クイックテスト（5分）
[QUICK_TEST_GUIDE.md](QUICK_TEST_GUIDE.md) の手順に従ってテスト

### チェックリスト
```
□ サイトが正常に表示される
□ HTTPSで配信されている
□ Service Workerが登録されている
□ PWAとしてインストールできる
□ オフラインで動作する（ネットワークをオフにして確認）
□ トレーニング記録が追加できる
□ 記録が保存される（ページをリロードしても残る）
□ Geminiレポートが生成できる
□ ダークモードが動作する
□ モバイルで正常に表示される
```

---

## 🔄 更新方法

### GitHub Pagesの場合
1. GitHubリポジトリでファイルを編集
2. コミット
3. 自動的にデプロイされます（1～3分）

### Netlify/Vercelの場合
1. GitHubリポジトリにプッシュ
2. 自動的にデプロイされます（数秒～1分）

---

## 🌐 カスタムドメインの設定（オプション）

独自ドメイン（例: `muscle-log.com`）を使用したい場合：

### GitHub Pages
1. ドメインを購入（例: Google Domains, Namecheap）
2. DNSレコードを設定:
   ```
   A レコード: 185.199.108.153
   A レコード: 185.199.109.153
   A レコード: 185.199.110.153
   A レコード: 185.199.111.153
   ```
3. リポジトリの Settings → Pages → Custom domain にドメインを入力
4. 「Save」をクリック

### Netlify
1. Site settings → Domain management → Add custom domain
2. ドメインを入力
3. DNSレコードを設定（Netlifyが指示してくれます）

### Vercel
1. Project Settings → Domains → Add
2. ドメインを入力
3. DNSレコードを設定（Vercelが指示してくれます）

---

## ❓ よくある質問

### Q1: デプロイに失敗しました
**A**: 以下を確認してください：
- すべてのファイルがアップロードされているか
- `index.html` がルートディレクトリにあるか
- HTTPSで配信されているか

### Q2: Service Workerが登録されません
**A**: HTTPSで配信されていない可能性があります。GitHub Pages、Netlify、Vercelは自動的にHTTPSになるので、通常は問題ありません。

### Q3: PWAとしてインストールできません
**A**: 以下を確認してください：
- HTTPSで配信されているか
- `manifest.json` が正しく配置されているか
- Service Workerが登録されているか

### Q4: データが消えてしまいました
**A**: IndexedDBはブラウザのデータです。ブラウザのキャッシュをクリアすると消えます。定期的にデータエクスポート機能を使用してバックアップしてください。

---

## 🎉 デプロイ完了！

おめでとうございます！MUSCLE LOGが本番環境で動作しています！

### 次のステップ
1. スマホにPWAとしてインストール
2. トレーニングを記録
3. Gemini連携を設定（[GEM_SETUP_GUIDE.md](GEM_SETUP_GUIDE.md) 参照）
4. 日々のトレーニングを記録して分析

### 共有
友達や家族にもシェアしてあげてください！
```
💪 筋トレ記録アプリ「MUSCLE LOG」を公開しました！
完全無料、オフライン対応、プライバシー保護！

https://your-username.github.io/muscle-log/
```

**ハッピートレーニング！🏋️‍♂️💪✨**

---

## 📞 サポート

問題が発生した場合：
- **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** - トラブルシューティング
- **[QUICK_FIX.md](QUICK_FIX.md)** - 緊急時の対応

---

**デプロイガイド作成日**: 2025-12-26  
**対応バージョン**: 3.8.1  
**ステータス**: ✅ デプロイ準備完了
