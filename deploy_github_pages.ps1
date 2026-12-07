# 星渡りの系譜 v6（権利クリア版）GitHub Pages 自動公開スクリプト (Windows PowerShell)
$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  星渡りの系譜 v6（権利クリア版）GitHub Pages 自動公開" -ForegroundColor Yellow
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

Set-Location -Path $PSScriptRoot

# 1. Check git
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "[エラー] Git がインストールされていません。" -ForegroundColor Red
    Write-Host "以下からインストールして再実行してください: https://git-scm.com/download/win" -ForegroundColor Yellow
    Write-Host "（または PowerShell で: winget install Git.Git ）" -ForegroundColor Gray
    Read-Host "Enterキーで終了します"
    exit 1
}

# 2. Check gh (GitHub CLI)
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    Write-Host "[案内] GitHub CLI (gh) が見つかりません。" -ForegroundColor Yellow
    $ans = Read-Host "winget を使って自動で GitHub CLI をインストールしますか？ (y/N)"
    if ($ans -match "^[yY]$" -and (Get-Command winget -ErrorAction SilentlyContinue)) {
        winget install --id GitHub.cli -e --source winget
        Write-Host "インストール完了後、このウィンドウを閉じて再度『GitHub自動公開.bat』を実行してください。" -ForegroundColor Green
    } else {
        Write-Host "https://cli.github.com/ から GitHub CLI をインストールしてから再実行してください。" -ForegroundColor Yellow
    }
    Read-Host "Enterキーで終了します"
    exit 1
}

# 3. Authenticate with GitHub
$authOk = $true
try {
    gh auth status 2>$null | Out-Null
    if ($LASTEXITCODE -ne 0) { $authOk = $false }
} catch {
    $authOk = $false
}

if (-not $authOk) {
    Write-Host "GitHub へ初回ログインします（画面の案内に従ってブラウザで認証してください）..." -ForegroundColor Cyan
    gh auth login --web --git-protocol https
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[エラー] GitHub ログインがキャンセルまたは失敗しました。" -ForegroundColor Red
        Read-Host "Enterキーで終了します"
        exit 1
    }
}

$ghUser = (gh api user -q .login).Trim()
Write-Host "ログイン中の GitHub ユーザー: $ghUser" -ForegroundColor Green

$defaultRepo = "hoshivatari-edu-rpg"
$repoName = Read-Host "作成・更新するリポジトリ名を入力（空欄で $defaultRepo ）"
if ([string]::IsNullOrWhiteSpace($repoName)) { $repoName = $defaultRepo }
$repoName = $repoName.Trim()

# 4. Ensure git user config
$gitName = git config user.name
if ([string]::IsNullOrWhiteSpace($gitName)) { git config user.name $ghUser }
$gitEmail = git config user.email
if ([string]::IsNullOrWhiteSpace($gitEmail)) { git config user.email "$ghUser@users.noreply.github.com" }

# 5. Init & commit
if (-not (Test-Path ".git")) {
    git init -b main
} else {
    git branch -M main
}

git add -A
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) {
    git commit -m "Deploy: 星渡りの系譜 権利クリア・完全オリジナル版 v6"
} else {
    Write-Host "変更はありません。現在のコミットを反映します。" -ForegroundColor Gray
}

# 6. Create or push repo
$repoExists = $true
try {
    gh repo view "$ghUser/$repoName" 2>$null | Out-Null
    if ($LASTEXITCODE -ne 0) { $repoExists = $false }
} catch {
    $repoExists = $false
}

if ($repoExists) {
    Write-Host "既存リポジトリ $ghUser/$repoName にプッシュします..." -ForegroundColor Cyan
    git remote remove origin 2>$null
    git remote add origin "https://github.com/$ghUser/$repoName.git"
    git push -u origin main
} else {
    Write-Host "新規 Public リポジトリ $ghUser/$repoName を作成してプッシュします..." -ForegroundColor Cyan
    gh repo create $repoName --public --source=. --remote=origin --push --description "星渡りの系譜 ～知恵を継ぐ三代の旅路～ 権利クリア・完全オリジナル版 v6"
}

# 7. Enable GitHub Pages (GitHub Actions mode)
Write-Host "GitHub Pages（自動デプロイ）を有効化しています..." -ForegroundColor Cyan
gh api -X POST "repos/$ghUser/$repoName/pages" -f build_type=workflow 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
    gh api -X PUT "repos/$ghUser/$repoName/pages" -f build_type=workflow 2>$null | Out-Null
}

# 8. Trigger workflow
gh workflow run deploy-pages.yml --repo "$ghUser/$repoName" 2>$null | Out-Null

$siteUrl = "https://$ghUser.github.io/$repoName/"
$actionsUrl = "https://github.com/$ghUser/$repoName/actions"

Write-Host ""
Write-Host "============================================================" -ForegroundColor Green
Write-Host "  自動公開のセットアップが完了しました！" -ForegroundColor Yellow
Write-Host "  公開URL（1〜2分後に開けます）:" -ForegroundColor White
Write-Host "    $siteUrl" -ForegroundColor Cyan
Write-Host ""
Write-Host "  デプロイ進行状況:" -ForegroundColor White
Write-Host "    $actionsUrl" -ForegroundColor Gray
Write-Host "============================================================" -ForegroundColor Green
Write-Host ""

$openAns = Read-Host "公開URLをブラウザで開きますか？ (Y/n)"
if ($openAns -notmatch "^[nN]$") {
    Start-Process $siteUrl
}
Read-Host "Enterキーでウィンドウを閉じます"
