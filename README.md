# app-itonami-ki — Ki

樹液（sap）— koke・hakkou などからの信号を吸い上げ（absorb）、成果物に合成し（synthesize）、公開し（bloom）、期間ごとの年輪（ring）として残します。

Tauri **3.0.0-alpha.6** の独立 app（`tauri-runtime-wry`、OS の WebView）と、同じファイルの static Web ビルドです。記録はすべてこの端末の中（localStorage、key `itonami.ki.v1`）に保存し、外部へは通信しません。外部操作の宣言もありません（`dist/descriptor.json` の `operations: []`）。保存に失敗したときは画面に表示します。

## できること

| 操作 | 内容 |
| --- | --- |
| 吸収する (absorb) | koke（fixation）・hakkou（ferment）などからの信号を取り込みます。 |
| 合成する (synthesize) | 吸収した入力から成果物を作ります。推論は含みません。結果の名前・確信度・モデル名を記録します。 |
| 開花させる (bloom) | 合成した成果物を公開済みとして記録します（この端末内の記録です）。 |
| 年輪を刻む (ring) | 期間（ISO 8601、例: P7D）内の開花の数をスナップショットにします。 |
| 経路を記録する (mapRoute) | — |
| 状態を見る (getStatus) | synthesize ID か bloom ID のどちらかを入れます。 |

記録（collection）: `cloud.itonami.ki.absorb`、`cloud.itonami.ki.synthesis`、`cloud.itonami.ki.bloom`、`cloud.itonami.ki.ring`、`cloud.itonami.ki.route`

## 補足

- 流れ: absorb → synthesize → bloom。ring は独立で、期間内の bloom の数を数えます。
- synthesize は推論（LLM）を含みません。結果の名前・確信度・モデル名を入力して記録します。推論を入れる場合は、別途ローカル推論か、操作ごとの同意つきの外部操作として設計します。
- 既存の挙動をそのまま移しました: synthesize は absorb ID の記録がないとき、ID に `nonexistent` を含む場合だけ拒否し、それ以外は空の absorb 記録を作ります（旧テスト互換のための挙動）。
- domain の詳しい説明は [`docs/domain.md`](docs/domain.md)（旧 `kotoba/README.md`）にあります。

## 構成

| パス | 役割 |
| --- | --- |
| `src/domain/` | domain logic（TypeScript）。ビルド時に Node の type stripping で JS にします（bundler・依存なし） |
| `src/local-store.js` | この端末内の record store。domain が使う `read` / `write` を localStorage で実装 |
| `src/app-def.js` | 画面の操作と domain 関数・collection の対応 |
| `src/ui/` | 依存なしの UI。DOM はテキストノードだけで組み、HTML 文字列を使いません（CSP `style-src 'self'`） |
| `osdk/` | Palantir Foundry OSDK (`@osdk/maker@0.94.0`, `@osdk/generator@2.95.0`, `@osdk/client@2.95.0`)。`ri.ontology.main.ontology.cloud-itonami-ki-v1`（1 Interface / 6 ObjectTypes / 5 LinkTypes / 5 ActionTypes / Charter Gates `KI1`–`KI7`、Green-Cross `ADR-2608130100`・Credential Cards `ADR-0093` 準拠） |
| `scripts/` | Typed Node 24 `.mts` スクリプト（`build.mts`, `hygiene.mts`, `android-apk.mts`） |
| `vendor/` | kotoba-lang/kotoba の `kotoba-client-runtime.js` / consent CSS と `PINS.json`。`scripts/build.mts` および `scripts/hygiene.mts` が digest のずれで失敗します |
| `src-tauri/` | Tauri v3 host。read-only command は `awai_host_info` の 1 つだけ。filesystem・network・shell・installer 権限なし |
| `cljs/` | 旧 ClojureScript UI（amu でビルド）。この app のビルド・テストでは使いません |
| `lg-clj/` | サーバー側 LangServer pod（Clojure）。この app からは呼びません |

## コマンド（Node 24 + `pnpm@10.17.1`）

```text
pnpm install --frozen-lockfile
pnpm run check          # hygiene → build → osdk:verify-sdk → typecheck → osdk:validate → osdk:test → test
pnpm test               # build してから domain・host-info・local-only のテスト（ki.test.ts, host-info.test.mts, local-only.test.mts）
pnpm run build          # dist/ と SHA-256 の release.json
pnpm run osdk:validate  # OSDK ontology + KI1–KI7 charter gate validation
pnpm run osdk:test      # OSDK runtime, two-phase action, & domain parity tests
pnpm run build:desktop  # native desktop 実行ファイル（bundle・署名なし）
pnpm run build:android  # Android debug APK（scripts/android-apk.mts）
```

## 状態と制限（AWAI-3079, AWAI-4352）

- 旧構成（Cloudflare Worker の XRPC dispatcher / adapter、`wrangler.jsonc`、`@etzhayyim/sdk`）は削除しました。履歴は git にあります。
- 検証済み: `pnpm run check`（hygiene・static build・OSDK deterministic SDK verify・typecheck・OSDK validate/test・domain/host-info/local-only test）、`cargo check`（Tauri 3.0.0-alpha.6）。
- 未検証: native window の起動、`tauri build`、Android、署名、配布。アイコンは app-soshiki の仮アイコンです。

## Android（Itonami Store）

AWAI-3502 で Android 版を加えました。Store の ID は `network.itonami.ki` です。

- `pnpm run build:android`（`scripts/android-apk.mts`）が、`tauri android build --debug --apk --target aarch64` で APK を作り、SHA-256 を表示します。Android SDK・NDK 27・JDK 21・Rust の `aarch64-linux-android` が要ります。
- 出力は `src-tauri/gen/android/app/build/outputs/apk/universal/debug/app-universal-debug.apk`（約 20 MB、手元の Android debug 鍵で署名）です。
- manifest に `INTERNET` 権限はありません。OS が app の通信をすべて止めます。
- ネイティブライブラリは 16 KB 境界にそろえ（Android 15 以降の 16 KB ページ）、debug 情報を除いています。画面はシステムバーと切り欠きを避け、明暗の配色に合わせます。
- Store への掲載は network-awai/awai-os の `android/local-apps.json` と `build.py --local-apps-dir` で行います。
- 確認済み: APK の作成、パッケージ名・権限・署名・16 KB 境界の確認。エミュレータでの起動は awai-os 側の記録を見てください。実機・署名済みの配布は未確認です。
