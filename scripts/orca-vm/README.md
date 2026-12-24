# 在 Orca 用 SSH Host 建立 dsh-browser 工作區

## 1. 準備連線與設定

先從主機主控台取得 SSH 主機金鑰指紋，在 Mac 核對相符後才將主機金鑰加入 `known_hosts`。
確認 Mac 有 `ssh` 和 `node`，且可用 SSH 金鑰免密碼登入。主機需有 Git、`node`、`pnpm`、`gh`、`codegraph` 和 `opencode`。

在 Mac 把 `scripts/orca-vm/ssh-state.example.json` 複製到 `${XDG_CONFIG_HOME:-$HOME/.config}/orca-vm/dsh-browser/ssh-state.json`。已有設定時請保留原檔。
若 `ORCA_SSH_STATE_FILE` 非空，改用它指定的檔案。將 `host`、`username`、`projectRoot` 分別填為 `<host>`、`<username>`、`<projectRoot>` 的實際值，最後一項須為主機上的絕對路徑。

每個欄位依序取非空的環境變數、state 檔中的非空值、腳本預設值。環境變數非空時，該欄直接略過讀檔。
合併後若 `host`、`username`、`projectRoot` 任一仍為空，腳本就會停止。

state 檔的 JSON 損壞時，需要讀檔的必填欄位若無法取得，腳本會停止。選填欄位則可能採用預設值或留空，建立仍可能成功。
環境變數已提供的值不受影響。即使建立成功，只要 stderr 出現 JSON 解析錯誤，都應先修復 state 檔。

### 核對這次請求與主機現況

`create` 輸出的 JSON 不含 `repoUrl` 和 `repoRef`。請分開核對兩欄，並從當次 stderr 判斷是否真的同步。

| 這次請求的值                                                                                                                                                                                      | checkout 現況                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 逐欄查看當次 `ORCA_SSH_REPO_URL`、`ORCA_SSH_REPO_REF`，再查當次使用的 state 檔（含 `ORCA_SSH_STATE_FILE` 指定的檔案），最後才用預設的 `https://github.com/elf-express/dsh-browser.git` 和 `dev`。 | 在主機的 `<projectRoot>` 執行 `git remote get-url origin`、`git branch --show-current` 和 `git rev-parse HEAD`，分別查網址、分支與提交。 |

若要直接核對參數，將只記錄引數、完全不連線的替身 `ssh` 放在 `PATH` 最前面，用相同環境變數和 state 檔重跑 `scripts/orca-vm/ssh-create.sh`。
查看替身收到的 `repo_url=` 和 `repo_ref=`。這次重跑只能核對請求，無法證明主機的同步結果。

只有首次 clone 會用 `repo_url`。既有 checkout 會從自己的 `origin` fetch。分支與 `repo_ref` 不同時會跳過同步，`create` 仍可成功。

例如，state 檔指定本 repo 的網址與 `dev`，主機已有乾淨的 checkout，`origin` 指向本 repo，分支是 `dev`。
若當次設定 `ORCA_SSH_REPO_URL=<另一個網址>` 和 `ORCA_SSH_REPO_REF=<另一支分支>`，請求的就是另一個網址和分支。
主機的 `origin`、分支和 `HEAD` 都不變。stderr 會說明分支不符並保留現況，`create` 仍成功。

## 2. 在 Mac 選擇食譜

新增工作區時，先把「執行於」設成「本機 Mac」。上次選過其他主機時要先切回來，選單才會顯示「工作區專屬環境」，再選「SSH Host」。

## 3. 找到工作樹

工作樹位於主機的 `<projectRoot>/.orca/worktrees/<repo>/<名稱>`。Mac 不會新增這個工作樹，只會短暫出現 `.orca-preparing/`。

## 4. 確認依賴已安裝

建立工作區時可能沒有自動安裝依賴。若未執行，請在主機上進入該工作樹的根目錄，手動執行一次以下指令。

<!-- install -->

```bash
pnpm install --frozen-lockfile
```

## 5. 辨認側邊欄中的工作區

同一台主機若也是已配對的 Orca server，側邊欄會顯示兩個工作區項目，兩者指向同一個目錄。

## 6. 從 stderr 確認同步和工具狀態

`create` 成功時，checkout 仍可能落後或缺少工具。請查看當次 stderr，以下情況都可能回報成功。

- 有未提交的變更時，腳本會跳過同步。
- 目前分支與 `repoRef` 不同，或處於 detached HEAD 時，腳本會跳過同步。
- 已 fetch 但無法快轉時，腳本保留原本的 `HEAD`。訊息固定寫 `local commits`，請看 Git 的錯誤判斷實際原因。
- 只有本地分支領先時，快轉命令會成功，但 `HEAD` 仍與 `origin/<repoRef>` 不同。
- 主機缺少 `node`、`pnpm`、`gh`、`codegraph` 或 `opencode` 時，腳本只印警告。

主機缺少 Git 時，腳本會停止。腳本不會檢查既有 checkout 的 `origin` 是否指向本 repo，請自行核對。

## 7. 找不到食譜時

選單只讀取 Mac 主要 checkout 的 `orca.yaml`。請確認該檔案已包含 `ssh-host` 食譜。
