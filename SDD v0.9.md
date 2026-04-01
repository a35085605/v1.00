# SDD：Photovoltaic-Data Web 專案

* **版本**：v0.9
* **作者**：—
* **日期**：2025-11-17
* **範圍**：

---

## 1. 目標與成功指標 

### **產品目標**

* 提供接近 Excel 操作手感的 Web 表格式資料輸入介面，降低學習成本。 
* 內建 Image Viewer、Smart Decimal、R± Mode 強化功能，對應專案特定欄位與工作流。 
* 具備圖片查看區以快速鍵入資料，支援鍵盤切換且不干擾表格焦點。 
* 提供跨 Tab、跨 Table 的靈活資料組織方式，與資料的自動計算、分析。 

### **成功指標（MVP）** 
 
* 鍵盤導航、快捷鍵全數可用，且與預期一致
* 鍵入與貼上資料皆能正確解析與儲存
* Smart Decimal 對應欄位表現正確；R± Mode 切換正確
* Image Viewer 能成功讀取本地資料夾並以 A/D/W/S 切換/旋轉，不影響表格焦點
* 跨 Table 資料同步、公式計算結果正確
 
--- 
 
## 2. 用戶與情境 
 
* **主要用戶：** 太陽能光電測試工程人員。 
* **核心情境：** 以鍵盤為主導，快速輸入與檢核多筆測試數據。 
* **核心需求：** 簡化輸入，自動計算資料並輸出格式化報告。 
 
---
 
## 3. 資訊架構與導覽 
 
### 3.1 頂部 

* 分頁（Tab） 
* 工具列（Tool Bar） 
  
### 3.2 Tab 元素
 
| key                   | label         | component                                   | state  | 
|-----------------------|---------------|---------------------------------------------|--------| 
| dataInput             | 資料輸入區     | Image Viewer, acPanelTable, dcInverterTable | active | 
| dcSampling            | DC 抽驗區     | dcSamplingTable                              | active | 
| raSampling            | RA 區         | raSamplingTable                             | active | 
| voltageCurrentTest    | 電壓電流測試區 | viTable                                     | active | 
| voltageResistanceTest | 電壓阻抗測試區 | vrTable                                     | active | 

### 3.3 資料輸入區（Data Input） 

#### 佈局
* **左側**：圖片查看區（Image Viewer） 
 
* **右側**： 
  * AC 箱表
  * DC&INV 表

#### 工具列（Tool Bar）
* Smart Decimal 模式切換（Smart Decimal Switch）
* R± Mode 切換（Resistance Pair Mode Switch）
* 圖片資料夾綁定
* 表格配置（Table Configurator）
* 新增表格按鈕
* 匯入/匯出功能（TODO）

### 3.4 DC 抽驗區（Dc Sampling）

#### 佈局
* DC 抽驗表

#### 工具列（Tool Bar）
* 抽驗規則切換 (Sampling Rule Switch)
* 重新抽驗按鈕

### 3.5 RA 區（RA Sampling）

#### 佈局
* RA 抽驗表

#### 工具列（Tool Bar）
* 抽驗規則切換 (Sampling Rule Switch)
* 重新抽驗按鈕

### 3.6 電壓電流測試區（Voltage Current Test）

#### 佈局
* VI 測試表

### 3.7 電壓阻抗測試區（Voltage Resistance Test）

#### 佈局
* VR 測試表

---
 
## 4. 表格 （Table） 
 
### 4.1 類型 
 
系統共包含六類 Table，各自用途如下： 
 
| tableType             | label    | instancePolicy                  | rowPolicy                             | 
|-----------------------|----------|---------------------------------|---------------------------------------| 
| acPanel               | AC 箱表   | 唯一（static）                  | 固定單列（static）                     | 
| dcInverter            | DC&INV 表 | 可新增、刪除、重排（repeatable） | Row 可增刪（預設 3 列）（repeatable）    | 
| dcSampling            | DC 抽驗表 | 唯一（static）                  | 從所有 dcInverter 中隨機抽驗（sampled） | 
| raSampling            | RA 抽驗表 | 唯一（static）                  | 從所有 dcInverter 中隨機抽驗（sampled） | 
| voltageCurrentTest    | VI 測試表 | 一一對應 dcInverter（derived）  | 一一對應 dcInverter（derived）         | 
| voltageResistanceTest | VR 測試表 | 一一對應 dcInverter（derived）  | 一一對應 dcInverter（derived）         | 

### 4.2 表格標題列（Table Header） 
 
#### Header Fields 

可以類比為一 Row 
 
* ac 
  1. 期數（period） 
 
* dCInverter 
  1. 箱體名稱（panelName） 
  2. 接地電阻（groundResistance） 
 
* raSampling
  1. 模組功率（modulePower） 
  2. 期望 RA （expectedRa） 
 
* vi、vr 
  1. 箱體名稱（panelName）（derived） 

#### 摺疊/展開 Table 

#### 拖曳重排 

### 4.3 表格頁腳（Table Footer） 
 
#### **Button：** 

* 新增列（`rowPolicy: repeatable`） 
* 新增 Table（`instancePolicy: repeatable`） 
* 複製 Table 至剪貼簿
* 清空 Table（`instancePolicy: repeatable`） 
* 刪除 Table（`instancePolicy: repeatable`） 
 
### 4.4 表格主體（Table Body） 
 
Column、Row、Cell 
 
### 4.5 欄標題（Column Header） 
 
每個欄標題定義該列儲存格的屬性，包括： 
 
* 資料來源（Data Source）： 
  * **Static：** **唯讀**，靜態值 
  * **Input：** 使用者直接輸入，允許編輯 Cell，保存時直接落在 Raw Value 
  * **Derived：** **唯讀**，由其他欄位或表格推導，內含 Dependencies  與 Formula 
 
* 資料類型（Data Type）： 決定使用哪種 Parser、Formatter；或不使用 
 
* 單位（Unit） 
 
* 精度（Precision） 
 
### 4.6 列標題（Row Header） 
 
* UI 顯示列號從 1 開始
* 刪除/插入 Row 後需重排 Row Index
 
### 4.7 儲存格（Cell） 
 
#### 資料儲存與顯示 
 
每個儲存格（Cell Value）同時維護兩個層級的值： 
 
* **原始值（Raw Value）**：通過 Parser 後的產生數值，僅用於計算與儲存，不包含單位或格式。 
 0313
* **顯示文字（Formatted Text）**：通過 Formatter 後產生的文字，用於 UI 渲染，包含單位、精度控制與小數位補零。 
 
#### 解析器（Parser） 
 
將使用者於 Cell Editor 中輸入的字串解析並儲存至 Raw Value 

#### Numer
* 僅保留**數字**與**首個小數點（`.`）**；所有正負號、單位符號與其他非數字字元一律忽略，不進入 Raw Value 
* 依照 Column Header 設定的 Precision 進行 截斷（Truncate），不做四捨五入。 
 
#### Time
* 使用者輸入**時刻**；非時長
* 只保留最前方四位數字，其餘截斷
* Raw Value 自午夜起**分鐘數**儲存
* 可解析：
    * 630 → 06:30
    * 20:45 → 20:45
    * 8:5 → 08:05

#### 顯示格式化（Formatter） 
 
將 Raw Value 轉換為 Formatted Text   
 
#### Number
根據 Column Header 定義，決定 Unit 與 Precision 的套用方式 
* **Unit** 於數值尾端補上欄位定義的單位（Append Unit） 
* **Precision** 自動補零至指定的小數位數 
 
#### Time 
時間欄位使用專屬格式， 顯示為 `hh:mm`（24小時制）；若位數不足，自動於前方補零 
 
### 4.8 AC 箱表結構 
 
#### Header 

| index | key    | label | dataType   | unit | precision | formatPattern | dataSource | 
|-------|--------|-------|------------|------|-----------|---------------|-------------| 
| 0     | period | 期數  | string     |      |           |               | input       | 
 
#### Body 
 
| index | key              | label   | dataType   | unit | precision | formatPattern | dataSource | 
|-------|------------------|---------|------------|------|-----------|----------------|-----------| 
| 0     | voltageRS        | R-S     | number     | V    | 1         | 0.0 V          | input     | 
| 1     | voltageST        | S-T     | number     | V    | 1         | 0.0 V          | input     | 
| 2     | voltageRT        | R-T     | number     | V    | 1         | 0.0 V          | input     | 
| 3     | voltageRN        | R-N     | number     | V    | 1         | 0.0 V          | input     | 
| 4     | voltageSN        | S-N     | number     | V    | 1         | 0.0 V          | input     | 
| 5     | voltageTN        | T-N     | number     | V    | 1         | 0.0 V          | input     | 
| 6     | currentR         | R       | number     | A    | 1         | 0.0 A          | input     | 
| 7     | currentS         | S       | number     | A    | 1         | 0.0 A          | input     | 
| 8     | currentT         | T       | number     | A    | 1         | 0.0 A          | input     | 
| 9     | groundResistance | 接地電阻 | number     | Ω    | 2         | 0.00 Ω         | input     | 
 
### 4.9 DC&INV表結構 
 
#### Header 
 
| index | key              | label   | dataType   | unit | precision | formatPattern | dataSource | 
|-------|------------------|---------|------------|------|-----------|---------------|------------| 
| 0     | panelName        | 箱體名稱 | string     |      |           |               | input      | 
| 1     | groundResistance | 接地電阻 | number     | Ω    | 2         | 0.00 Ω        | input      | 
 
#### Body 
 
| index | key                | label    | dataType | unit | precision | formatPattern | dataSource | 
|-------|--------------------|----------|----------|------|-----------|---------------|------------| 
| 0     | stringCount        | 串列數   | number   |      | 0          | 0             | input      | 
| 1     | measurementTime    | 量測時間 | time     |      |            | hh:mm         | input      | 
| 2     | moduleTemperature  | 模組溫度 | number   | ℃   | 0          | 0 ℃          | input      | 
| 3     | current            | 電流     | number   | A    | 1          | 0.0 A         | input      | 
| 4     | operatingVoltage   | 工作電壓 | number   | V    | 0          | 0 V           | input      | 
| 5     | openCircuitVoltage | 開路電壓 | number   | V    | 0          | 0 V           | input      | 
| 6     | rPlus              | 阻抗 R+  | number   | Ω    | 1          | 0.0 Ω         | input      | 
| 7     | rMinus             | 阻抗 R-  | number   | Ω    | 1          | 0.0 Ω         | input      | 

### 4.10 DC抽驗表結構 
 
#### Body 
 
| index | key                | label   | dataType | unit | precision | formatPattern | dataSource | dependencies | formula |
|-------|--------------------|---------|----------|------|-----------|---------------|------------|--------------|---------|
| 0     | panelName          | 箱體    | string   |      |           |               | derived     |             |         |
| 1     | stringIndex        | 串列編號 | string   |      |           |               | derived    |             |         |
| 2     | measurementTime    | 量測時間 | time     |      |           | hh:mm         | derived    |             |         |
| 3     | openCircuitVoltage | 開路電壓 | number   | V    | 0         | 0 V           | derived    |             |         |
| 4     | samplingResistance | 抽驗電阻 | number   | Ω    | 2         | 0.00 Ω        | derived    |             |         |
| 5     | samplingcurrent    | 抽驗電流 | number   | A    | 1         | 0.0 A         | derived    |             |         |
| 6     | samplingVoltage    | 抽驗電壓 | number   | V    | 0         | 0 V           | derived    |             |         |

#### 公式（Formula）
* **panelName:** dcInverter.panelName
* **stringIndex:** 以 "-" 連接字串 dcInverter.panelName, dcInverter.rowIndex + 1
* **measurementTime:** dcInverter.measurementTime
* **openCircuitVoltage:** dcInverter.openCircuitVoltage
* **samplingResistance:** dcInverter.rPlus
* **samplingcurrent:** dcInverter.current
* **samplingVoltage:** dcInverter.operatingVoltage

### 4.11 RA抽驗表結構 
 
#### Header 
 
| index | key         | label    | dataType | unit | precision | formatPattern | dataSource | 
|-------|-------------|----------|----------|------|-----------|----------------|-----------|
| 0     | modulePower | 模組功率  | number   | W    | 0         | 0 W            | input     |
| 1     | expectedRa  | 期望 RA   | number   | %    | 1         | 0.0 %          | input     |

#### Body 
 
| index | key                | label     | dataType | unit | precision | formatPattern | dataSource | dependencies | formula | 
|-------|--------------------|-----------|----------|------|-----------|---------------|------------|--------------|---------| 
| 0     | stringIndex        | 串列編號   | string   |      |           |               | derived    |              |         |
| 1     | measurementTime    | 量測時間   | time     |      |           | hh:mm         | derived    |              |         |
| 2     | moduleTemperature  | 模組溫度   | number   | ℃   | 0         | 0 ℃          | derived    |              |         |
| 3     | irradiance         | 日射量     | number   | W/m² | 0         | 0 W/m²        | input      |              |         |
| 4     | voltageAtMaxPower  | Vmp       | number   | V    | 0         | 0 V           | derived    |              |         |
| 5     | currentAtMaxPower  | Imp       | number   | A    | 1         | 0.0 A         | derived    |              |         |
| 6     | maxPower           | Pmp       | number   | W    | 0         | 0 W           | derived    |              |         |
| 7     | expectedIrradiance | 期望日射量 | number   | W/m² | 0         | 0 W/m²        | derived    |              |         |
| 8     | ra                 | RA        | number   | %    | 1         | 0.0 %           | derived   |             |         |

#### 公式（Formula）
* **stringIndex:** 以 "-" 連接字串dcInverter.panelName, dcInverter.rowIndex + 1
* **measurementTime:** dcInverter.measurementTime
* **moduleTemperature:** dcInverter.moduleTemperature
* **voltageAtMaxPower:** dcInverter.operatingVoltage
* **currentAtMaxPower:** dcInverter.current
* **maxPower:** dcInverter.operatingVoltage * dcInverter.current
* **expectedIrradiance:** raSampling.maxPower * 100000 / ( dcInverter.stringCount * raSampling.modulePower * raSampling.expectedRa )
* **ra:** raSampling.maxPower * 100000 / ( dcInverter.stringCount * raSampling.modulePower * raSampling.irradiance )

### 4.12 VI測試表結構 
 
#### Header 
 
| index | key       | label   | dataType | unit | precision | formatPattern | dataSource | dependencies | formula | 
|-------|-----------|---------|----------|------|-----------|---------------|------------|--------------|---------|
| 0     | panelName | 箱體名稱 | string   |      |           |               | derived    |              |         |
 
#### Body 
 
| index | key                | label   | dataType | unit | precision | formatPattern | dataSource | dependencies | formula | 
|-------|--------------------|---------|----------|------|-----------|---------------|-------------|-------------|---------|
| 0     | stringIndex        | 串列編號 | string   |      |           |               | derived     |             |         |
| 1     | current            | 電流     | number   | A    | 1         | 0.0 A         | derived     |             |         |
| 2     | openCircuitVoltage | 開路電壓 | number   | V    | 0         | 0 V           | derived     |             |         |

#### 公式（Formula）
* **panelName:** dcInverter.panelName
* **stringIndex:** 以 "-" 連接字串dcInverter.panelName, dcInverter.rowIndex + 1
* **current:** dcInverter.current
* **openCircuitVoltage:** dcInverter.openCircuitVoltage

### 4.13 VR測試表結構 
 
#### Header 
 
| index | key       | label   | dataType | unit | precision | formatPattern | dataSource | dependencies | formula | 
|-------|-----------|---------|----------|------|-----------|---------------|------------|--------------|---------|
| 0     | panelName | 箱體名稱 | string   |      |           |               | derived    |              |         |
 
#### Body 
 
| index | key             | label    | dataType | unit | precision | formatPattern | dataSource | dependencies | formula | 
|-------|-----------------|----------|----------|------|-----------|---------------|------------|--------------|---------|
| 0     | stringIndex     | 串列編號 | string   |      |           |               | derived    |              |         |
| 1     | stringCount     | 串列數   | number   |      | 0         | 0             | derived    |              |         |
| 2     | unitString      | 串       | string   |      |           |               | static     |              |         |
| 3     | measuredVoltage | 測量電壓 | number   | null | 0         | 0             | derived    |              |         |
| 4     | unitVolt        | 伏特     | string   |      |           |               | static     |              |         |
| 5     | rPlus           | 阻抗 R+  | number   | null | 2         | 0.00          | derived    |              |         |
| 6     | unitOhmPlus     | 歐姆     | string   |      |           |               | static     |              |         |
| 7     | rMinus          | 阻抗 R-  | number   | null | 2         | 0.00          | derived    |              |         |
| 8     | unitOhmMinus    | 歐姆     | string   |      |           |               | static     |              |         |

#### 公式（Formula）
* **panelName:** dcInverter.panelName
* **stringIndex:** 以 "-" 連接字串dcInverter.panelName, dcInverter.rowIndex + 1
* **stringCount:** dcInverter.stringCount
* **measuredVoltage:** dcInverter.operatingVoltage
* **rPlus:** dcInverter.rPlus
* **rMinus:** dcInverter.rMinus

### 4.14 表格配置（Table Configurator）
設定 DC&INV Tables 的**表格數**與各表格的**行數**

--- 
 
## 5. 儲存格行為 （Cell Behavior）

### 5.1 選取模式
* **選取高亮：** 藍色邊框 + 半透明藍色背景

#### 焦點（Focus）

* **Cell 焦點** 單擊 Cell、或導航至其他 Cell 僅改變焦點，未進入編輯模式
* **Table 焦點：** 整個 Table 具有較粗的邊框標示

記錄每個表格最後選取的焦點座標 Last Focused Cell（Column、Row），預設為首 Cell

#### 多選（Multi Selections）
多選只影響複製、貼上、刪除；設起始點為焦點，自焦點延伸一個矩形區域，只有焦點將進入編輯模式

* **矩形高亮：** 藍色邊框 + 半透明藍色背景
* **限制範圍：** 僅限同類型 Table 的 Grid 內，不選 Header

### 5.2 編輯模式（Edit Mode）
叫出 Cell Editor

#### 完整編輯模式（Full）
以雙擊、F2 進入編輯模式時

* 可操控游標，Arrow 用來移動游標

#### 快速編輯模式（Quick）
鍵入可列印字元、Backspace 進入編輯模式時

* 游標固定於末端，Arrow 用來導航

### 5.3 編輯初始值（Initial Value）
有四種來源

* Raw Value：完整編輯模式下的**大部分欄位**
* Formatted Text：完整編輯模式下的**時間欄位**
* Keyed： 鍵入的字元
* Empted： Backspace


## 6. 導航行為（Navigation Behavior）

### 6.1 

#### 維度（Dimension）
* vertical: 垂直
* horizontal: 水平

#### 方向（Direction）
* forward： 正向移動（水平：右、垂直：下）
* backward： 反向移動（水平：左、垂直：上）

#### 位置（Position）
* first: 第一個元素
* last: 最後一個元素
* prev： 上一個元素
* current： 當前元素
* next： 下一個元素

#### 導航範疇（Navigation Scope）

* element：單一元素（cell / header cell）
* axis：單一 row、column
* grid：單一 grid
* header：標題列區域
* section：header 或 grid 區塊
* selection：多選區
* data-block：連續資料區塊

#### 導航邊界（Navigation Boundary）

* header： 標題列的 first / last cell
* column： 欄的 first / last cell
* row： 列的 first / last cell
* grid： 整個 grid 的 first / last cell
* data： 連續有值區塊的 first / last cell（TODO）
* select： 多選區的 first / last cell
* rPair： R+、R- 區塊的 first / last cell

#### 行動（Action）

* noop： 無行為
* step： 單步移動（+1 / -1）
* jump： Scope 內多步移動
* loop： Scope 內迴繞
* wrap： 換列／換欄
* transition： section 間切換（Header ⇄ Grid）
* traverse： Grid 穿越至下一 Grid（Grid ⇄ Grid）

### 6.2 導航原則（Navigation Policy）

#### Enter、Tab
Navigation Scope 限定在單一 grid（gridBoundary: `noop`），遇到 grid 邊界則 `wrap`
* Enter: `forward, vertical, step`, columnBoundary: `wrap` 至 `next column first cell`, gridBoundary: `noop`
* Shift + Enter: `backward, vertical, step`, columnBoundary: `wrap` 至 `prev column last cell`, gridBoundary: `noop`
* Tab: `forward, horizontal, step`, rowBoundary: `wrap` 至 `next row first cell`, gridBoundary: `noop`
* Shift + Tab: `backward, horizontal, step`, rowBoundary: `wrap` 至 `next row last cell`, gridBoundary: `noop`

#### Arrow
類似 Enter、Tab，但在邊界時 Navigation Scope 可以跨 grid（`traverse`）
* ArrowUp: `backward, vertical, step`, columnBoundary: `traverse` 至 `prev grid current column last cell`
* ArrowDown: `forward, vertical, step`, columnBoundary: `traverse` 至 `next grid current column first cell`
* ArrowLeft: `backward, horizontal, step`, rowBoundary: `wrap` 至 `next row last cell`, gridBoundary: `traverse` 至 `prev grid last cell`
* ArrowRight: `forward, horizontal, step`, rowBoundary: `wrap` 至 `next row first cell`, gridBoundary: `traverse` 至 `next grid first cell`

#### PageUp、PageDown
直接 `traverse` 至下一 grid 的相同 column 邊界
* PageUp: `backward, vertical`, `traverse` 至 `prev grid current column last cell`
* PageDown: `forward, vertica`, `traverse` 至 `next grid current column first cell`

#### Home / End、Ctrl + Arrow
* Ctrl + ArrowUp: `jump` 至 `current column first cell`
* Home、Ctrl + ArrowLeft: `jump` 至 `current row first cell`
* Ctrl + ArrowDown: `jump` 至 `current column last cell`
* End、Ctrl + ArrowRight: `jump` 至 `current row last cell`
* Ctrl + Home: `jump` 至 `current grid first cell`
* Ctrl + End： `jump` 至 `current grid last cell`

### 6.3 標題列（Header）

#### Body → Header
* Ctrl + Number（快捷鍵、非導航） `transition` 至第 N 個 header cell
* Enter、Tab、Arrow 無法進入 Header

#### Header 內導航
* ArrowLeft、ArrowRight: 限定於 header 內 `loop`

#### Header → Body
* ArrowDown: `transition` 至 `current grid last_focuse column first cell`
* ArrowUp: `transition` 至 `prev grid last_focuse column last cell`
* Enter、Tab: `transition` 至 `current grid first cell`
* Shift + Enter、Shift + Tab: `transition` 至 `prev grid last cell`

### 6.4 多選選取（Shift）
限定在單一 Grid 內
* Shift + Arrow 
* Ctrl + Shift + Arrow
* Shift + Home/End
* Ctrl + Shift + Home/End

### 6.5 多選選區（select）
導航範圍限定於多選矩形區域內，整體多選區為 `loop`

### 6.6 R± 模式開啟導航（rPair）
類似多選選區導航，導航範圍限定於 R+、R- 

於 R+、R- 兩欄位下 Enter 將優先適用以下規則：
* Current Row R+ → Current Row R-
* Current Row R- → Next Row R+
* Last Row R-（Last R-）→ `noop`

### 6.7 唯讀欄位
正常導航、多選

---

## 7. 快捷鍵

* **Ctrl + A：** 全選（Select All）（Grid內部）
* **Ctrl + Z：** 復原（Undo）
* **Ctrl + Y：** 重做（Redo）
* **Ctrl + C：** 複製（Copy）
* **Ctrl + X：** 剪下（Cut）
* **Ctrl + V：** 貼上（Paste）
* **Delete：** 清空 Cell
* **Backspace：** 清空 Cell 後進入編輯模式
* **Ctrl + Enter：** 新增 Row
* **Ctrl + Shift + Enter：** 新增 Table
* **Ctrl + Number：** `transition` 至第 N 個 header cell

---

## 8. 剪貼簿（Clip Board）
儲存為 **TSV**

### 8.1 複製（Copy）

### 8.2 貼上（Paste）
* 貼上直接進 Parser，不開啟 Cell Editor
* `dataSource = 'input'` 才會處理貼上事件

#### 來源溢出
* 於當前 Grid 自動新增至目標 Row
* 截斷多餘的 Column

#### 來源溢出（多選區塊）
不自動新增，截斷多餘的 Column、Row

---

## 9. Smart Decimal（智慧小數輸入）

### 目的
在指定小數位數欄位（如 `precision: 1 | 2`）時，允許使用者於 Cell Editor 僅輸入整數序列，最終保存為小數。

### 模式

可於工具列切換：
* **關閉：** 不使用 Smart Decimal
* **開啟：** Cell Editor 輸入整數序列，Parser 轉成小數儲存
* **預覽：** Input Preview 顯示於「Smart Decimal HUD」
* **增強：** Input Preview 即時渲染於 Cell Editor

### 互動規格

#### 編輯中
以 `precision: 2` 為例：
1. 輸入 1 → 預覽 0.01
2. 再輸入 2（組合成 12）→ 預覽 0.12

兼容直接輸入小數

#### 結束編輯後
* Parser 根據 Precision 轉換為對應小數位數 Raw Value
* Formatter 渲染 Formatted Text 依欄位補上單位（若有）

#### 貼上事件
* 選取模式下貼上事件不走 Smart Decimal 與 Cell Editor，直接使用 Parser

#### 邊界處理
Cell Editor 中不限制輸入精度，由 Parser 進行截斷

---

## 10. R± Mode（Resistance Pair Mode）

### 目的
在輸入阻抗時，使用者以 Enter 於 **R+ ↔ R-** 之間左右交錯流動，提升效率。

### 行為

#### 基本模式
* **常規模式**：Enter → 向下 `step`（標準表格行為）。
* **R± Mode 開啟**
   * 焦點在 **R+** → Enter、Tab → 向右 `step` 至 **Current Row 的 R-**
   * 焦點在 **R-** → Enter、Tab → `wrap` 至 **Next Row 的 R+**
   * 其它欄位不受影響
    * **Arrow：** 保持原有模式，不受 R± Mode 影響，無範圍限制

#### 邊界處理
* **Last Row R- + Enter/Tab：** `traverse` 至 Next Grid 的 First Row 的 R+
* **First Row R+ + Shift + Ente/Tab：** `traverse` 至 Prev Grid 的 Last Row 的 R+

---

## 11. 圖片查看區（Image Viewer）

### 目的
查看本地圖片輔助資料鍵入，以鍵盤快速切換，不影響 Table 操作。

### 需求

#### 基本功能

* 置於資料輸入區畫面左半
* 可調節寬度的抽屜，圖片自動適配當前寬度
* 讀取本地資料夾，使用者第一次需授權（建議採用 File System Access API；瀏覽器不支援時提供資料夾拖放建立暫存清單）。
* 支援圖片格式：jpg、png、webp、bmp。

#### 鍵盤快捷鍵
* A = 前一張
* D = 下一張
* W = 順時針旋轉
* S = 逆時針旋轉

#### 焦點隔離
* **關鍵原則：** 在選取模式下按 A/D/W/S 不應觸發儲存格編輯、亦不移動儲存格焦點
* **實現方式：** 全域熱鍵 + event.preventDefault()
* **編輯模式處理：** 當處於 Cell Editor 時，A/D/W/S 應正常作為文字輸入，不觸發圖片操作
* **事件攔截優先序：** 全域層監聽 A/D/W/S：若 isEditing=false 且焦點在 Grid → preventDefault() → 派發給 ImageViewer。

---

## 12. UI/UX 細節

### 12.1 Ghost Text

**顯示規則：**
* 儲存格無值時顯示淡灰色文字的 Formatted Parttern
* 不可選取、編輯、複製到剪貼簿（複製為空字串）
* 選取儲存格時仍可見；進入編輯模式時切換至 Cell Editor

### 12.2 焦點框、多選框

* 單選焦點框： 藍色邊框 + 半透明藍色背景
* 多選： 
    * 焦點框
    * 矩形選區： 藍色邊框 + 半透明藍色背景

### 12.3 Smart Decimal HUD

* 緊貼選取格左上角
* 呈現即時小數值（不含單位）
* 僅在 Smart Decimal 預覽模式開啟且適用欄位時顯示

### 12.4 Table 佈局

#### Table 結構
* 奇偶 Row 背景顏色交錯

#### 多 Tables 排列
* AC Table 固定在頂部
* DC&INV Tables 垂直排列，每個 Table 間隔 20px

### 12.5 R± Mode
* 開啟後 R+ 與 R- 欄位有獨特背景色與邊框

### 12.6 **欄寬/列高**
* 固定（MVP）

---

## 13. 技術方案（前端）

### 13.1 技術棧

* **框架：** React + TypeScript
* **狀態管理：** Zustand
* **表格渲染：** 自研輕量 grid
* **滾動虛擬化：** react-window / react-virtualized（未來大量列時）
* **右鍵選單：** 自訂 ContextMenu（攔截瀏覽器預設）
* **檔案存取（圖片）：** File System Access API；不支援時提供拖放備援
* **資料持久化：** IndexedDB 本地快取 + REST API 同步

---

## 14. 目錄結構

```cs
excel-like-webapp/
├── public/
│   ├── manifest.json
│   └── favicon.ico
├── src/
│   ├── application/                         # 應用級佈局/路由/入口視圖
│   │   ├── AppShell.tsx
│   │   ├── TabManager.tsx                   # 管理多 Tab 切換
│   │   └── index.ts
│   ├── ui/                                  # 純 UI 元件（無業務邏輯）
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Tabs.tsx
│   │   ├── Toolbar.tsx                      # 從 features 移至 ui
│   │   ├── Drawer.tsx                       # 抽屜元件
│   │   └── index.ts
│   ├── features/                            # 功能域重新組織
│   │   ├── data-input/                      # 原 tab1，重新命名
│   │   │   ├── components/
│   │   │   │   ├── DataInputTab.tsx         # 原 Tab1View
│   │   │   │   ├── AcPanelTable/
│   │   │   │   │   ├── AcPanelTableView.tsx
│   │   │   │   │   ├── AcPanelTableHeader.tsx    # AC 表頭元件
│   │   │   │   │   └── index.ts
│   │   │   │   ├── DCInverterTable/         # 原 DcInvTable，重新命名
│   │   │   │   │   ├── DCInverterTableView.tsx
│   │   │   │   │   ├── DCInverterTableHeader.tsx
│   │   │   │   │   ├── DCInverterTableFooter.tsx  # 表格頁腳
│   │   │   │   │   └── index.ts
│   │   │   │   ├── GridOverlay.tsx
│   │   │   │   ├── SmartDecimalHUD.tsx
│   │   │   │   └── index.ts
│   │   │   ├── hooks/
│   │   │   │   ├── useDataInputNavigation.ts # 專門處理資料輸入區導航
│   │   │   │   ├── useRPairMode.ts           # R± 模式專用 hook
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   ├── dc-sampling/                      # DC 抽驗區（TODO）
│   │   │   ├── components/
│   │   │   │   ├── DCSamplingTab.tsx
│   │   │   │   ├── DCSamplingTable.tsx
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   ├── ra-sampling/                      # RA 區（TODO）
│   │   │   ├── components/
│   │   │   │   ├── RASamplingTab.tsx
│   │   │   │   ├── RASamplingTable.tsx
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   ├── voltage-current-test/             # 電壓電流測試區（TODO）
│   │   │   ├── components/
│   │   │   │   ├── VoltageCurrentTestTab.tsx
│   │   │   │   ├── VITestTable.tsx
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   ├── voltage-resistance-test/          # 電壓阻抗測試區（TODO）
│   │   │   ├── components/
│   │   │   │   ├── VoltageResistanceTestTab.tsx
│   │   │   │   ├── VRTestTable.tsx
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   ├── image-viewer/                     # 圖片查看區
│   │   │   ├── components/
│   │   │   │   ├── ImageViewer.tsx
│   │   │   │   ├── ImageDisplay.tsx
│   │   │   │   ├── ImageControls.tsx
│   │   │   │   ├── ImageUploadZone.tsx
│   │   │   │   ├── ImageDrawer.tsx           # 可調節寬度抽屜
│   │   │   │   └── index.ts
│   │   │   ├── hooks/
│   │   │   │   ├── useImageNavigation.ts     # 專門處理 A/D/W/S 快捷鍵
│   │   │   │   ├── useImageFolder.ts
│   │   │   │   ├── useFileSystemAccess.ts    # File System Access API
│   │   │   │   └── index.ts
│   │   │   ├── ImageViewer.tsx
│   │   │   └── index.ts
│   │   ├── toolbar/                          # 工具列功能
│   │   │   ├── components/
│   │   │   │   ├── ToolbarContainer.tsx
│   │   │   │   ├── SmartDecimalToggle.tsx    # Smart Decimal 開關
│   │   │   │   ├── RPairToggle.tsx           # R± Mode 開關
│   │   │   │   └── index.ts
│   │   │   ├── Toolbar.tsx
│   │   │   └── index.ts
│   │   └── context-menu/
│   │       ├── ContextMenu.tsx
│   │       └── index.ts
│   ├── grid/                                # 表格核心引擎層
│   │   ├── engine/
│   │   │   ├── navigation/                  # 導航系統重新組織
│   │   │   │   ├── navigationEngine.ts      # 核心導航引擎
│   │   │   │   ├── boundaryDetector.ts      # 邊界檢測邏輯
│   │   │   │   ├── axisNavigation.ts        # 軸向導航（table/header/grid/row/column）
│   │   │   │   ├── crossTableNavigation.ts  # 跨表格導航
│   │   │   │   ├── dataBlockNavigation.ts   # Ctrl+Arrow 資料區塊導航
│   │   │   │   └── index.ts
│   │   │   ├── selection/
│   │   │   │   ├── selectionEngine.ts       # 選取引擎
│   │   │   │   ├── multiSelection.ts        # 多選邏輯
│   │   │   │   ├── focusManager.ts          # 焦點管理
│   │   │   │   └── index.ts
│   │   │   ├── editing/
│   │   │   │   ├── editingEngine.ts         # 編輯狀態機
│   │   │   │   ├── cellEditor.ts            # Cell Editor 邏輯
│   │   │   │   ├── editModeDetector.ts      # 編輯模式檢測（Full/Quick）
│   │   │   │   └── index.ts
│   │   │   ├── clipboard/
│   │   │   │   ├── clipboardEngine.ts       # 剪貼簿引擎
│   │   │   │   ├── tsvProcessor.ts          # TSV 處理
│   │   │   │   ├── pasteHandler.ts          # 貼上處理（溢出、多選等）
│   │   │   │   └── index.ts
│   │   │   ├── calculation/                 # 跨表格計算引擎
│   │   │   │   ├── formulaEngine.ts         # 公式計算
│   │   │   │   ├── dependencyTracker.ts     # 依賴追蹤
│   │   │   │   ├── derivedDataCalculator.ts # derived 欄位計算
│   │   │   │   └── index.ts
│   │   │   ├── commands/                    # 命令系統
│   │   │   │   ├── commandEngine.ts         # 命令引擎
│   │   │   │   ├── undoRedoManager.ts       # Undo/Redo 管理
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   ├── render/                          # 渲染層
│   │   │   ├── TableGrid.tsx
│   │   │   ├── TableCell.tsx
│   │   │   ├── TableHeader.tsx
│   │   │   ├── TableFooter.tsx              # 表格頁腳渲染
│   │   │   ├── CellEditor.tsx
│   │   │   ├── FocusIndicator.tsx           # 焦點指示器
│   │   │   ├── SelectionOverlay.tsx         # 選取覆蓋層
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── domain/                              # 業務規則層
│   │   ├── tables/                          # 表格定義（按 SDD 重新組織）
│   │   │   ├── acPanel/
│   │   │   │   ├── acPanelTableDefinition.ts     # AC 表結構定義
│   │   │   │   ├── acPanelColumnDefinitions.ts   # AC 欄位定義
│   │   │   │   └── index.ts
│   │   │   ├── dcInverter/                  # Dc&Inv 表
│   │   │   │   ├── dcInverterTableDefinition.ts
│   │   │   │   ├── dcInverterColumnDefinitions.ts
│   │   │   │   └── index.ts
│   │   │   ├── dcSampling/                  # DC 抽驗表
│   │   │   │   ├── dcSamplingTableDefinition.ts
│   │   │   │   ├── dcSamplingColumnDefinitions.ts
│   │   │   │   └── index.ts
│   │   │   ├── raSampling/                  # RA 抽驗表
│   │   │   │   ├── raSamplingTableDefinition.ts
│   │   │   │   ├── raSamplingColumnDefinitions.ts
│   │   │   │   └── index.ts
│   │   │   ├── voltageCurrentTest/          # VI 測試表
│   │   │   │   ├── viTableDefinition.ts
│   │   │   │   ├── viColumnDefinitions.ts
│   │   │   │   └── index.ts
│   │   │   ├── voltageResistanceTest/       # VR 測試表
│   │   │   │   ├── vrTableDefinition.ts
│   │   │   │   ├── vrColumnDefinitions.ts
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   ├── sampling/                        # 抽驗器
│   │   │   ├── samplingEngine.ts            # 抽驗引擎
│   │   │   ├── dcSamplingRowFactory.ts      # DC 抽驗表列工廠
│   │   │   ├── raSamplingRowFactory.ts      # RA 抽驗表列工廠
│   │   ├── parsing/                         # 解析器
│   │   │   ├── numberParser.ts              # 數字解析（含 Smart Decimal）
│   │   │   ├── timeParser.ts                # 時間解析
│   │   │   ├── stringParser.ts              # 字串解析
│   │   │   ├── parserFactory.ts             # 解析器工廠
│   │   │   └── index.ts
│   │   ├── formatting/                      # 格式化器
│   │   │   ├── numberFormatter.ts           # 數字格式化（含單位、精度）
│   │   │   ├── timeFormatter.ts             # 時間格式化
│   │   │   ├── smartDecimalFormatter.ts     # Smart Decimal 預覽
│   │   │   ├── formatterFactory.ts          # 格式化器工廠
│   │   │   └── index.ts
│   │   ├── validation/                      # 驗證規則
│   │   │   ├── cellValidator.ts             # Cell 驗證
│   │   │   ├── tableValidator.ts            # 表格驗證
│   │   │   ├── crossTableValidator.ts       # 跨表驗證
│   │   │   └── index.ts
│   │   ├── business-rules/                  # 業務規則
│   │   │   ├── calculationRules.ts          # 計算規則
│   │   │   ├── derivationRules.ts           # 衍生欄位規則
│   │   │   └── index.ts
│   │   ├── shortcuts.ts                     # 快捷鍵規則表
│   │   └── index.ts
│   ├── hooks/                               # 全域 Hooks
│   │   ├── keyboard/                        # 鍵盤相關 hooks
│   │   │   ├── useKeyboardRouter.ts         # 全域鍵盤路由
│   │   │   ├── useGlobalHotkeys.ts          # 全域熱鍵（A/D/W/S 等）
│   │   │   ├── useNavigationKeys.ts         # 導航按鍵處理
│   │   │   └── index.ts
│   │   ├── useClipboard.ts
│   │   ├── useContextMenu.ts
│   │   ├── useSmartDecimal.ts
│   │   ├── useMultiSelection.ts
│   │   ├── useTableSynchronization.ts       # 跨表格同步
│   │   ├── useDataPersistence.ts            # 資料持久化
│   │   └── index.ts
│   ├── store/                               # 狀態管理（按 Tab 重新組織）
│   │   ├── slices/
│   │   │   ├── contextMenuSlice.ts          # 右鍵選單
│   │   │   ├── dataInputSlice.ts            # 資料輸入區狀態
│   │   │   ├── dcSamplingSlice.ts           # DC 抽驗區狀態
│   │   │   ├── raSamplingSlice.ts           # RA 區狀態
│   │   │   ├── voltageCurrentTestSlice.ts   # VI 測試區狀態
│   │   │   ├── voltageResistanceTestSlice.ts # VR 測試區狀態
│   │   │   ├── imageViewerSlice.ts          # 圖片查看區狀態
│   │   │   ├── uiSlice.ts                   # UI 狀態
│   │   │   ├── gridEngineSlice.ts           # grid引擎狀態
│   │   │   └── index.ts
│   │   ├── middleware/                      # 中間件
│   │   │   ├── persistenceMiddleware.ts     # 持久化中間件
│   │   │   ├── calculationMiddleware.ts     # 計算中間件
│   │   │   ├── syncMiddleware.ts            # 同步中間件
│   │   │   └── index.ts
│   │   ├── appStore.ts
│   │   ├── initialization.ts
│   │   ├── rootStore.ts                     # 根 store
│   │   ├── persistence.ts                   # IndexedDB 持久化
│   │   └── index.ts
│   ├── types/                               # 類型定義
│   │   ├── tables/                          # 表格相關類型
│   │   │   ├── tableDefinition.ts           # 表格定義類型
│   │   │   ├── columnDefinition.ts          # 欄位定義類型
│   │   │   ├── cellValue.ts                 # Cell 值類型
│   │   │   ├── tableInstance.ts             # 表格實例類型
│   │   │   └── index.ts
│   │   ├── grid/                            # 網格相關類型
│   │   │   ├── navigation.ts                # 導航類型
│   │   │   ├── selection.ts                 # 選取類型
│   │   │   ├── editing.ts                   # 編輯類型
│   │   │   ├── focus.ts                     # 焦點類型
│   │   │   └── index.ts
│   │   ├── domain/                          # 業務領域類型
│   │   │   ├── dataTypes.ts                 # 資料類型
│   │   │   ├── parsingTypes.ts              # 解析相關類型
│   │   │   ├── formattingTypes.ts           # 格式化相關類型
│   │   │   └── index.ts
│   │   ├── ui/                              # UI 相關類型
│   │   │   ├── componentTypes.ts            # 元件類型
│   │   │   ├── eventTypes.ts                # 事件類型
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── utils/                               # 工具函數
│   │   ├── table/                           # 表格工具
│   │   │   ├── tableUtils.ts
│   │   │   ├── cellUtils.ts                 # Cell 工具函數
│   │   │   ├── rangeUtils.ts                # 原 ranges.ts
│   │   │   ├── coordinateUtils.ts           # 座標計算
│   │   │   └── index.ts
│   │   ├── parsing/                         # 解析工具
│   │   │   ├── numberParsingUtils.ts
│   │   │   ├── timeParsingUtils.ts
│   │   │   ├── stringParsingUtils.ts
│   │   │   └── index.ts
│   │   ├── formatting/                      # 格式化工具
│   │   │   ├── numberFormattingUtils.ts
│   │   │   ├── timeFormattingUtils.ts
│   │   │   ├── unitFormattingUtils.ts       # 單位格式化
│   │   │   └── index.ts
│   │   ├── keyboard/                        # 鍵盤工具
│   │   │   ├── keyboardUtils.ts             # 鍵盤事件處理
│   │   │   ├── hotkeyUtils.ts               # 快捷鍵工具
│   │   │   └── index.ts
│   │   ├── clipboard/                       # 剪貼簿工具
│   │   │   ├── clipboardUtils.ts
│   │   │   ├── tsvUtils.ts                  # TSV 處理工具
│   │   │   └── index.ts
│   │   ├── file/                            # 檔案處理工具
│   │   │   ├── fileSystemUtils.ts           # File System Access API 工具
│   │   │   ├── imageUtils.ts                # 圖片處理工具
│   │   │   └── index.ts
│   │   ├── constants.ts
│   │   ├── id.ts
│   │   ├── performance.ts
│   │   ├── validation.ts
│   │   ├── event.ts                         # 全域事件工具
│   │   └── index.ts
│   ├── styles/                              # 樣式檔案
│   │   ├── components/                      # 元件樣式
│   │   │   ├── table.css                    # 表格樣式
│   │   │   ├── image-viewer.css             # 圖片查看器樣式
│   │   │   └── toolbar.css                  # 工具列樣式
│   │   ├── globals.css                      # 全域樣式
│   │   ├── variables.css                    # CSS 變數
│   │   └── index.css
│   ├── App.css
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   ├── output.css
│   └── vite-env.d.ts
├── .eslintrc.js
├── .prettierrc
├── index.html
├── package.json
├── postcss.config.mjs
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── README.md
```