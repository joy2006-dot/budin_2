let quizData; // 用於儲存載入的 CSV 表格
let questions = []; // 儲存處理過的題目物件
let currentQuestionIndex = 0;
let score = 0;
let gameState = 'start'; // 遊戲狀態: 'start', 'quiz', 'results'

// --- 特效相關變數 ---
let cursorParticles = []; // 游標粒子效果
let selectionEffects = []; // 選項點擊效果

// --- 畫面配置變數 ---
let optionBoxes = []; // 選項按鈕的邊界
const optionHeight = 70; // 略微增加高度，更圓潤
const optionMargin = 15;
const puddingCornerRadius = 30; // 布丁感覺的圓角

// --- 布丁配色 (焦糖、奶油、布丁體) ---
const COLOR_CARAMEL = [150, 80, 0]; // 焦糖棕色
const COLOR_PUDDING_BODY = [255, 230, 180]; // 柔和的暖黃色
const COLOR_HIGHLIGHT = [255, 250, 220]; // 奶油/高光色
const COLOR_BACKGROUND = [250, 240, 230]; // 淺米白底色

// --- 粒子生成旗標 ---
let particlesGenerated = false; // 追蹤結果畫面的粒子是否已生成


// ----------------------------------------
// 1. 預載入 (Preload)
// ----------------------------------------
function preload() {
    // 載入 CSV 檔案，指定 'csv' 格式和 'header' (第一行為標頭)
    quizData = loadTable('questions.csv', 'csv', 'header');
}

// ----------------------------------------
// 2. 設定 (Setup)
// ----------------------------------------
function setup() {
    createCanvas(windowWidth, windowHeight);
    // 這裡我們在 HTML/CSS 中設定了字體，但 p5.js 的 textFont 優先
    textFont('Georgia'); // 設置一個通用的圓潤字體
    processQuizData(); // 處理載入的 CSV 資料
    noCursor(); // 隱藏預設游標，我們將自繪特效
}

// ----------------------------------------
// 3. 繪圖 (Draw) - 主迴圈
// ----------------------------------------
function draw() {
    background(COLOR_BACKGROUND); // 布丁背景色

    // 根據不同的遊戲狀態繪製不同畫面
    switch (gameState) {
        case 'start':
            drawStartScreen();
            break;
        case 'quiz':
            drawQuizScreen();
            break;
        case 'results':
            drawResultsScreen();
            break;
    }

    // 繪製所有特效 (保持在最上層)
    drawCursorEffect();
    drawSelectionEffects();
}

// ----------------------------------------
// 4. 資料處理
// ----------------------------------------
function processQuizData() {
    // 遍歷 CSV 中的每一行
    for (let row of quizData.rows) {
        let options = [
            row.get('OptionA'),
            row.get('OptionB'),
            row.get('OptionC'),
            row.get('OptionD')
        ];
        
        let answerLabel = row.get('Answer').trim().toUpperCase(); // 獲取 'A', 'B', 'C', 或 'D'
        let correctOptionText = '';

        // *** 偵錯修復: 將答案標籤 ('A','B'...) 轉換為實際的選項文字 ***
        if (answerLabel === 'A') correctOptionText = options[0];
        else if (answerLabel === 'B') correctOptionText = options[1];
        else if (answerLabel === 'C') correctOptionText = options[2];
        else if (answerLabel === 'D') correctOptionText = options[3];
        // *******************************************************************
        
        let q = {
            question: row.get('Question'),
            options: options,
            answer: correctOptionText // 現在 answer 儲存的是選項的文字
        };
        questions.push(q);
    }
}

// ----------------------------------------
// 5. 畫面繪製函式
// ----------------------------------------

// 繪製開始畫面
function drawStartScreen() {
    textAlign(CENTER, CENTER);
    fill(COLOR_CARAMEL);
    textSize(50); // 略大
    text('🍮 歡迎來到 p5.js 焦糖布丁測驗 🍮', width / 2, height / 2 - 100);

    // 繪製開始按鈕
    let btnX = width / 2 - 150;
    let btnY = height / 2 + 50;
    let btnW = 300;
    let btnH = 80;

    // 按鈕互動效果
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
        fill(255, 180, 50); // 滑鼠懸停時變亮黃
        stroke(COLOR_CARAMEL);
        strokeWeight(6); // 更粗的焦糖邊框
    } else {
        fill(COLOR_PUDDING_BODY); // 預設布丁顏色
        stroke(COLOR_CARAMEL);
        strokeWeight(3);
    }

    rect(btnX, btnY, btnW, btnH, puddingCornerRadius); // 圓角矩形
    fill(COLOR_CARAMEL);
    noStroke();
    textSize(36);
    text('點擊開始品嚐', width / 2, height / 2 + 90);
}

// 繪製測驗畫面
function drawQuizScreen() {
    if (currentQuestionIndex >= questions.length) {
        // 如果題目答完了
        gameState = 'results';
        return;
    }

    let q = questions[currentQuestionIndex];
    optionBoxes = []; // 清空上一題的按鈕位置
    const paddingLeft = 50; // 左邊距

    // 繪製題號
    textAlign(LEFT, TOP);
    fill(COLOR_CARAMEL);
    textSize(24);
    text(`第 ${currentQuestionIndex + 1} / ${questions.length} 塊布丁`, paddingLeft, 30);

    // 繪製問題 (使用深焦糖色) - 左對齊
    let questionAreaY = height * 0.2; // 繪製區域的起始Y
    let questionAreaH = height * 0.3; // 繪製區域的高度
    
    textAlign(LEFT, CENTER); // 設置水平左對齊，垂直置中
    fill(COLOR_CARAMEL[0] - 50, COLOR_CARAMEL[1] - 50, COLOR_CARAMEL[2] - 50); // 更深的焦糖
    textSize(34);
    
    // 繪製在指定區域內
    text(q.question, 
         paddingLeft, 
         questionAreaY, 
         width * 0.8 - paddingLeft, 
         questionAreaH);

    // 繪製選項
    let startY = height / 2;
    let optionW = width * 0.6;
    let optionX = width / 2 - optionW / 2;

    for (let i = 0; i < q.options.length; i++) {
        let y = startY + i * (optionHeight + optionMargin);
        let box = { x: optionX, y: y, w: optionW, h: optionHeight, index: i };
        optionBoxes.push(box); // 儲存按鈕邊界

        // 檢查滑鼠是否懸停
        if (mouseX > box.x && mouseX < box.x + box.w && mouseY > box.y && mouseY < box.y + box.h) {
            fill(COLOR_HIGHLIGHT); // 懸停時的奶油白色
            stroke(COLOR_CARAMEL);
            strokeWeight(4);
        } else {
            fill(COLOR_PUDDING_BODY); // 預設布丁色
            stroke(COLOR_CARAMEL);
            strokeWeight(2);
        }
        rect(box.x, box.y, box.w, box.h, puddingCornerRadius); // 繪製選項按鈕，大圓角

        // 繪製選項文字
        fill(COLOR_CARAMEL);
        noStroke();
        textAlign(LEFT, CENTER);
        textSize(26);
        text(q.options[i], box.x + 30, box.y + box.h / 2); // 調整文字位置
    }
}

// 繪製結果畫面 (包含動畫)
function drawResultsScreen() {
    let finalScore = (score / questions.length) * 100;
    let resultText = '';
    let resultColor;
    
    // *** 粒子生成邏輯移動並控制只執行一次 ***
    if (!particlesGenerated) {
        if (finalScore < 80) {
            generateSingleBurstEncouragement(); // 單次生成星星灑落
        } 
        particlesGenerated = true; // 設置旗標，阻止再次生成
    }
    // ****************************************

    // 根據分數決定要顯示哪個動畫
    if (finalScore >= 80) {
        drawPraiseAnimation(); // 稱讚的動畫 (連續生成)
        resultText = `🌟 太棒了！你的布丁品嚐得分是 ${finalScore.toFixed(0)} 分 🌟`;
        resultColor = color(255, 180, 0); // 金黃色
    } else if (finalScore >= 50) {
        // drawEncouragementAnimation 函式不再被連續呼叫
        resultText = `😋 不錯喔！你的得分是 ${finalScore.toFixed(0)} 分 😋`;
        resultColor = color(180, 100, 0); // 橘棕色
    } else {
        // drawEncouragementAnimation 函式不再被連續呼叫
        resultText = `🥄 再接再厲！你的得分是 ${finalScore.toFixed(0)} 分 🥄`;
        resultColor = color(100, 50, 0); // 深焦糖色
    }

    fill(resultColor);
    textSize(46);
    textAlign(CENTER, CENTER);
    text(resultText, width / 2, height / 2 - 50);

    // 繪製重玩按鈕
    let btnX = width / 2 - 150;
    let btnY = height / 2 + 100;
    let btnW = 300;
    let btnH = 80;

    // 按鈕互動效果
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
        fill(COLOR_HIGHLIGHT); // 奶油色
        stroke(COLOR_CARAMEL);
        strokeWeight(6);
    } else {
        fill(COLOR_PUDDING_BODY);
        stroke(COLOR_CARAMEL);
        strokeWeight(3);
    }
    rect(btnX, btnY, btnW, btnH, puddingCornerRadius);
    fill(COLOR_CARAMEL);
    noStroke();
    textSize(36);
    text('再來一塊布丁', width / 2, height / 2 + 140);
}


// ----------------------------------------
// 6. 動畫與特效函式
// ----------------------------------------

// --- 稱讚動畫 (星星/金黃粒子 - 連續生成) ---
function drawPraiseAnimation() {
    // 每 5 幀隨機在畫面上產生一個 "星星"
    if (frameCount % 5 === 0) {
        let x = random(width);
        let y = random(height * 0.7); // 集中在畫面上半部
        let goldHue = 40; // 金黃色相 (在 HSB 模式下)
        // 產生 20 個粒子
        for (let i = 0; i < 20; i++) {
            selectionEffects.push(new Particle(x, y, goldHue));
        }
    }
}

// --- 單次生成星星灑落特效 (取代 drawEncouragementAnimation) ---
function generateSingleBurstEncouragement() {
    let hue = 50; // 偏橘黃色相 (HSB 模式下)
    
    // 一次生成大量粒子
    for (let i = 0; i < 150; i++) { 
        let x = random(width);
        let y = random(-50, 0); // 從畫面頂部隨機位置開始灑落
        
        selectionEffects.push(new Particle(x, y, hue)); 
    }
}

// --- 游標特效 (湯匙/奶油拖尾) ---
function drawCursorEffect() {
    // 在滑鼠位置產生新粒子 (奶油拖尾保持不變)
    cursorParticles.push(new CursorParticle(mouseX, mouseY));

    // 繪製並更新所有粒子
    for (let i = cursorParticles.length - 1; i >= 0; i--) {
        let p = cursorParticles[i];
        p.update();
        p.display();
        if (p.isFinished()) {
            cursorParticles.splice(i, 1); // 移除生命結束的粒子
        }
    }
    
    // 繪製 Emoji 湯匙游標
    push();
    
    // 設置文字相關屬性
    textAlign(CENTER, CENTER); // 將 Emoji 中心點對齊滑鼠位置
    textSize(36); // 調整大小以符合游標
    fill(0); // Emoji 顏色通常不受 fill() 影響，但仍保持設置

    // 繪製湯匙 Emoji，並稍微偏移，讓尖端對準游標 (像點擊一樣)
    text('🥄', mouseX + 10, mouseY + 10);
    
    pop();
}

// --- 點擊選項特效 ---
function drawSelectionEffects() {
    for (let i = selectionEffects.length - 1; i >= 0; i--) {
        let e = selectionEffects[i];
        e.update();
        e.display();
        if (e.isFinished()) {
            selectionEffects.splice(i, 1); // 移除結束的特效
        }
    }
}

// ----------------------------------------
// 7. 使用者互動
// ----------------------------------------
function mousePressed() {
    if (gameState === 'start') {
        // 檢查是否點擊開始按鈕
        let btnX = width / 2 - 150;
        let btnY = height / 2 + 50;
        let btnW = 300;
        let btnH = 80;
        if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
            gameState = 'quiz'; // 開始測驗
        }
    } else if (gameState === 'quiz') {
        // 檢查是否點擊了某個選項
        for (let box of optionBoxes) {
            if (mouseX > box.x && mouseX < box.x + box.w && mouseY > box.y && mouseY < box.y + box.h) {
                checkAnswer(box.index, box.x + box.w / 2, box.y + box.h / 2); // 檢查答案並傳入點擊位置
                break; // 點擊後跳出迴圈
            }
        }
    } else if (gameState === 'results') {
        // 檢查是否點擊重玩按鈕
        let btnX = width / 2 - 150;
        let btnY = height / 2 + 100;
        let btnW = 300;
        let btnH = 80;
        if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
            resetQuiz(); // 重置遊戲
        }
    }
}

// ----------------------------------------
// 8. 輔助函式
// ----------------------------------------

// 檢查答案
function checkAnswer(selectedIndex, clickX, clickY) {
    let q = questions[currentQuestionIndex];
    let selectedOption = q.options[selectedIndex];
    
    // *** 偵錯修復: 比較用戶選擇的選項文字與處理過的正確答案文字 ***
    let isCorrect = (selectedOption === q.answer); 
    // ***************************************************************

    if (isCorrect) {
        score++;
        // 產生 "正確" 的特效 (柔和的綠色)
        selectionEffects.push(new SelectionRing(clickX, clickY, color(150, 255, 150)));
    } else {
        // 產生 "錯誤" 的特效 (柔和的紅色/草莓醬色)
        selectionEffects.push(new SelectionRing(clickX, clickY, color(255, 150, 150)));
    }

    // 移至下一題
    currentQuestionIndex++;
}

// 重置測驗
function resetQuiz() {
    score = 0;
    currentQuestionIndex = 0;
    gameState = 'start';
    selectionEffects = []; // 清空結果畫面上的動畫粒子
    particlesGenerated = false; // *** 重置旗標 ***
}

// ----------------------------------------
// 9. 特效的 "類別 (Class)"
// ----------------------------------------

// --- 游標拖尾粒子 (奶油/糖霜) ---
class CursorParticle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = random(-0.5, 0.5); // 更慢、更柔和
        this.vy = random(-0.5, 0.5);
        this.size = random(4, 8); // 稍微大一點，更像一坨
        this.life = 60; // 生命值
        this.color = color(COLOR_HIGHLIGHT[0], COLOR_HIGHLIGHT[1], COLOR_HIGHLIGHT[2], this.life * 4);
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
        this.color.setAlpha(this.life * 4); // 隨生命值降低透明度
    }
    display() {
        noStroke();
        fill(this.color);
        circle(this.x, this.y, this.size);
    }
    isFinished() {
        return this.life <= 0;
    }
}

// --- 選項點擊特效 (擴散的圓環) ---
class SelectionRing {
    constructor(x, y, c) {
        this.x = x;
        this.y = y;
        this.color = c;
        this.size = 0; // 從 0 開始
        this.maxSize = 120; // 稍微大一點
        this.life = 40; // 生命值 (持續時間)
    }
    update() {
        this.size = lerp(this.size, this.maxSize, 0.15); // 緩動放大
        this.life--;
        this.color.setAlpha(this.life * (255 / 40)); // 逐漸變透明
    }
    display() {
        noFill();
        stroke(this.color);
        strokeWeight(6); // 更粗的圓環
        circle(this.x, this.y, this.size);
    }
    isFinished() {
        return this.life <= 0;
    }
}

// --- 稱讚動畫粒子 (星星/金黃碎粒) ---
class Particle {
    constructor(x, y, baseHue) {
        this.x = x;
        this.y = y;
        this.angle = random(TWO_PI); // 隨機角度
        this.speed = random(1, 5); // 慢一點
        this.vx = cos(this.angle) * this.speed;
        this.vy = sin(this.angle) * this.speed;
        this.gravity = 0.05; // 較弱的重力
        this.life = 120;
        colorMode(HSB, 360, 100, 100, 1);
        this.color = color(baseHue + random(-10, 10), 80, 100, 1);
        colorMode(RGB, 255); // 記得切換回來
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity; // 加上重力
        this.life -= 1.0;
    }
    display() {
        noStroke();
        this.color.setAlpha(this.life / 120);
        fill(this.color);
        rect(this.x, this.y, 8, 8, 2); // 使用小方塊模擬碎粒
        this.color.setAlpha(1);
    }
    isFinished() {
        return this.life <= 0;
    }
}

// --- 鼓勵動畫粒子 (氣泡 - 類已移除功能，但類別保留) ---
class Bubble {
    constructor(x, y, c) {
        this.x = x + random(-20, 20);
        this.y = y;
        this.vx = random(-0.5, 0.5);
        this.vy = random(-1, -3); // 往上飄
        this.size = random(15, 35); // 更大的圓
        this.life = 150; 
        this.color = c;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
    }
    display() {
        this.color.setAlpha(this.life * 1.5);
        fill(this.color, 100); // 柔和的半透明內部
        stroke(this.color);
        strokeWeight(3);
        circle(this.x, this.y, this.size);
    }
    isFinished() {
        return this.life <= 0;
    }
}