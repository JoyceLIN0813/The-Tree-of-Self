// --------------------------- 🔥 Global Variables ---------------------------- //
let words = ["Tony", "Toothy", "Happy", "酸菜", "Lily", "Kevin", 
             "Inez", "Skye", "Henrientte", "Sandiego", "Doubao",
             "Yuzuru", "Cortis", "Ito Junya", "Japan Team", "Trouble",
             "Rae", "Iris", "Tina", "Kelsey", "lucia", "Samuel", "Winnie", "Iris"];
let leaves = []; //存储所有叶子的数组
let inkStains = [];
let ripples = [];
let flowers = [];

// ------------------------------ 🔥 setup ------------------------------------ //
function setup() {
  createCanvas(600, 600);
  textAlign(CENTER, CENTER);
  generateInkStains();
}

// ------------------------------ 🔥 draw ------------------------------------- //
function draw() {
  background (245, 245, 240); //米色bg
// ---------------- 0️⃣ 背景层：水墨 - 背景纹理 ------------------- //
  drawInkStains();
// ------------------------ 1️⃣ 樹葉子！ ------------------------ //
  drawFallingLeaves();
// ------------------------ 2️⃣ 櫻花！ ------------------------ //
  drawFlowers();
// --------------- 3️⃣ 调用Generative Text Tree ---------------- //
  randomSeed(99); //现在“锁定”随机数，准备画静止的树
  push(); //push和pop 包起來是為了防止translate/rotate影響到下一個
  drawGenerativeTextTree();
  pop();
// ------------------------ 4️⃣ 调用Fog ------------------------ //
  drawFog();
// ----------------------- 5️⃣ Ripples ------------------------- //
  drawRipples();
}

// ------------------------------ 🔥 mouse interaction --------------------------------- //
function mousePressed() { 
  triggerRipples(); //呼叫涟漪
  triggerFlowers(); //呼叫花瓣
}

// ------------------------------ 🔥 function + class --------------------------------- //
// ----------------------- Leaves (LAYER 1) ----------------------- //
function drawFallingLeaves() {
  randomSeed(millis()); //解锁随机数, 否则叶子会卡住或者走一样的路线

  if (abs(mouseX - pmouseX) > 2){ //检测鼠标移动：如果鼠标在动，就生成新叶子. 计算鼠标这一帧移动了多少距离
    leaves.push(new Leaf()); //每次移动生成 1-2 片叶子
  }

  for (let i = 0; i < leaves.length; i++){ //更新和显示每一片叶子
    leaves[i].update();
    leaves[i].display();
  }

  if (leaves.length > 500){ //如果叶子太多(比如超过500片)，删除最早的
    leaves.shift();
  }
}

class Leaf{
  constructor(){
    //初始位置：在树冠的范围内随机生成: (width/2 是树干中心, random(-200, 200) 是树冠的大致宽度)
    //初始高度：在树冠的中上部随机
    //叶子大小
    //飘落速度 - 重力
    //每个叶子都有“摆动节奏” (noise offset)
    //取一点树叶的绿色作为颜色，随机一点深浅 （random)
    this.x = width / 2 + random(-200, 200);
    this.y = random(180, 300); //在树冠区域50–300生成（原来的），现在的180，300会让叶子更靠近树冠中心
    this.size = random(3, 6);
    this.speedY = random(1, 2.5);
    this.noiseOffset = random(1000);
    this.color = color(100 + random(-20, 20), 150 + random(-20, 20), 100, 200);
    
    this.fallStopped = false; //状态：是否已经落地
    this.groundY = height - random(0, 15); //落地后的最终位置 - 错落一点，不要排成一条直线
  }
  update(){
    //如果落地了，就不再更新位置
    if (this.fallStopped) return;
    //下落
    this.y += this.speedY;
    //风吹 (Mouse Interaction) - mouse左，风左吹；mouse右，风右吹
    let wind = map(mouseX, 0, width, -1, 1);
    //自然摆动
    let sway = map(noise(this.noiseOffset + frameCount * 0.01), 0, 1, -1, 1);
    //应用 x 轴移动
    this.x += wind + sway;
    //落地检测 (堆积效果)
    if (this.y > this.groundY) {
      this.y = this.groundY; //修正位置到地面
      
      //落地后40% 停住，60%继续被风吹动    //删了这行先 this.fallStopped = true;   //标记为停止
      if (random(1) < 0.4) {
        this.fallStopped = true;
        }
    }
  }
  display(){
    noStroke();
    fill(this.color);
    ellipse(this.x, this.y, this.size, this.size);
  }
}
// ----------------------- Flowers (LAYER 2) ----------------------- //
function drawFlowers() {
  for (let i = flowers.length - 1; i >= 0; i--) {
    flowers[i].update();
    flowers[i].display();
    if (flowers[i].isOffScreen()) { //如果花瓣飞出屏幕太远，就删掉，节省内存
      flowers.splice(i, 1);
    }
  }
}
function triggerFlowers() {
  let numFlowers = int(random(3, 5)); //每次点击，从天上下5到10朵花瓣
  for(let i=0; i<numFlowers; i++){ //x坐标随机分布在屏幕上方
    flowers.push(new Flower(random(width), -20)); 
  }
}
class Flower {
  constructor(x, y) {
    this.pos = createVector(x, y); //位置
    this.vel = createVector(0, random(1, 3)); //初始速度(向下)
    this.acc = createVector(0, 0); //加速度
  
    this.size = random(5, 8);
    this.color = color(255, random(180, 220), random(200, 230), 200); //粉色+随机变化
    
    this.angle = random(TWO_PI); //当前旋转角度
    this.angularVel = random(-0.05, 0.05); //旋转速度
    
    this.noiseOffset = random(1000); // 用于自然飘动
  }
  update() {
    //计算花瓣和鼠标的距离
    let mousePos = createVector(mouseX, mouseY);
    let d = p5.Vector.dist(this.pos, mousePos);
    
    //如果鼠标靠近花瓣(d < 100px)
    if (d < 100) {
    //----- 1. 鼠标交互 (Mouse Interaction) ------//
      //计算一个从鼠标指向花瓣的向量 (排斥力)
      let force = p5.Vector.sub(this.pos, mousePos);
      force.normalize(); //统一力度
      force.mult(0.5);   //力度大小 (可以调大让它飞得更远)
      
      this.acc.add(force); //施加推力
    
      this.angularVel += random(-0.2, 0.2); //碰到鼠标时，疯狂旋转！
    }
    
    //----- 2. 自然重力与空气阻力 -----------------//
    this.acc.add(0, 0.02); // 微微的重力
    
    //----- 3. 自然飘动 (Noise) -----------------//
    let drift = map(noise(this.noiseOffset + frameCount * 0.01), 0, 1, -0.05, 0.05);
    this.acc.add(drift, 0);

    //----- 4. 物理运动更新 ---------------------//
    this.vel.add(this.acc); //速度增加
    this.vel.limit(5);      //限制最大速度，防止飞太快消失
    this.pos.add(this.vel); //位置更新
    
    this.acc.mult(0);       //清零加速度，等待下一帧
    this.vel.mult(0.95);    //空气阻力 (让被推飞后慢慢停下来)
    
    //----- 5. 旋转更新 ------------------------//
    this.angle += this.angularVel;
    this.angularVel *= 0.98; //旋转也会慢慢减速
  }
  
  display() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.angle);
    noStroke();
    fill(this.color);
    ellipse(0, 0, this.size, this.size * 0.8); //画一个稍微压扁的圆，像花瓣
    pop();
  }
  
  isOffScreen() { //检查是否飞出屏幕太远
    return (this.pos.y > height + 50 || this.pos.x < -50 || this.pos.x > width + 50);
  }
}
// ----------------------- Ripples (LAYER 4) ----------------------- //
function drawRipples() {
  for (let i = ripples.length - 1; i >= 0; i--){
    ripples[i].update();
    ripples[i].display();
    if (ripples[i].isDead()){
      ripples.splice(i, 1);
    }
  }
}

function triggerRipples() { //还是mousePressed()
  ripples.push(new Ripples(mouseX, mouseY)); 
}

class Ripples{
  constructor(x, y){
    this.x = x;
    this.y = y;
    this.branches = [] //存储裂纹的分支
    this.alpha = 255; //初始透明度 (不太明显隐约 - 230)
    this.radius = random(10);
    this.speed = 3; //扩散速度
  }
  update(){
    this.radius += this.speed; //变大
    this.alpha -= 2; //变淡
  }
  display() {
    noFill();
    stroke(255, 255, 255, this.alpha);  //淡淡的白青色线条
    strokeWeight(2);  //3太粗了
    
    // 画两个圈，水波的感觉
    ellipse(this.x, this.y, this.radius, this.radius * 0.8); //稍微压扁一点像透视
    stroke(255, 255, 255, this.alpha * 0.5);
    ellipse(this.x, this.y, this.radius * 0.7, this.radius * 0.7 * 0.8);
  }
  isDead() {
    return this.alpha <= 0;
  }
}
// ----------------------- Fog (LAYER 2) ----------------------- //
//让每个雾团的大小在 100～300 范围内，随时间平滑变化，并且每个雾团变化节奏不同
function drawFog(){
  let heartX = width / 2;
  let heartY = height - 150; //树心位置

  let d = dist(mouseX, mouseY, heartX, heartY);

  let fogTransparency = map(d, 0, 300, 0, 40); //最大透明度40 - 最浓
  let randomNoise = random(-10, 10); //randomNoise每一帧其实是固定的, 反而防止了雾气闪烁
  
  for (let i = 0; i < 60; i++) {
    let startRandomX = random(-100, width + 100); //给雾圆个出生点，在这附近飘移，不然只用noise会因为0-1输出乘width/height还是正态分布特性雾气只聚集在中心而不是平铺
    let startRandomY = random(-100, height + 100);
    let driftX = map(noise(frameCount * 0.001 + i * 100), 0, 1, -50, 50); //偏移漂浮每个圆，noise让平滑运动，-50-50则只在原点附近晃动
    let driftY = map(noise(frameCount * 0.001 + i * 200), 0, 1, -50, 50);
    let x = startRandomX + driftX; //固定基准点 + 雾圆根据时间改变飘移摇摆 = 雾气团块。  雾本身“位置大致不变”，但形状会轻轻“抖动、流动”
    let y = startRandomY + driftY;
    let size = map(noise(frameCount * 0.005 + i * 300), 0, 1, 100, 300); //大小也要随机
    let cloudAlpha = fogTransparency + randomNoise; //透明度
    noStroke();
    fill(245, 245, 240, cloudAlpha);
    ellipse(x, y, size, size); //原本是rect(0, 0, width, height);一整屏幕，现在换成了多个圆+noise
  }
}

// -------------- Generative Text Tree (LAYER 3) --------------- //
function drawGenerativeTextTree() {
  translate(width / 2, height); //把坐标系的原点 (0,0) 移动到画布的“底部中心”,从 (0,0) 向上画树干
  let trunkLength = 150;

  //画树干 (就是第一根“树枝”) ---------- 静态树干, 动态可以用windFactor吧，试试
  strokeWeight(10);
  stroke(50, 40, 30); //深棕色
  line(0, 0, 0, -trunkLength); //负的意思是向上画

  translate(0, -trunkLength); //把原点移动到树干的“顶端”
  drawBranch(trunkLength, 0); //从这里开始，调用递归函数, angle初始值是0
}

function drawBranch(len, angle) {
  //每次递归，树枝变细, 用 map() 把长度 (200 -> 10) 映射到粗细 (10 -> 1)
  let sw = map(len, 10, 200, 1, 10);
  strokeWeight(sw);
  stroke(50, 40, 30, 150); //半透明的棕色

  //--- 停止条件 (Base Case) ---
  //status1: if - 当树枝太短时 (比如短于10)，就“停止”递归, 并且在这里画上“叶子”(文字)
  //status2: else - 树枝还不够短，就继续“分裂”
  if (len < 10) {
    if (random(1) < 0.22) {
      // --- 画叶子 (文字) ---
      noStroke();
      fill(100, 150, 100, 200); //树叶的绿色
      textSize(14);

      let word = random(words);
      push();
      rotate(-angle); //随机轻微旋转-angle
      text(word, 0, 0);
      pop();
    }
  } 
  
  else {
    //case1: 画右边的树枝 --------------------
    let rightAngle = random(0.3, 0.5); //random(min, max)
    push();
    rotate(rightAngle); //rotate(random(0.4, 0.7));随机旋转一个角度, (0.5, 0.9)树会长得更“宽”, (0.2, 0.4)，树会长得更“窄”。
    line(0, 0, 0, -len * 0.7); //画一根更短的线 (长度 * 0.7)
    translate(0, -len * 0.7); //移动到这根新树枝的顶端
    drawBranch(len * 0.7, angle + rightAngle); //递归 - 再次调用自己
    pop();

    //case2: 画左边的树枝 --------------------
    let leftAngle = random(-0.4, -0.3);
    push();
    rotate(leftAngle);
    line(0, 0, 0, -len * 0.7);
    translate(0, -len * 0.7);
    drawBranch(len * 0.7, angle + leftAngle); //递归
    pop();
  }
}

// -------------------------- Ink Stain -----------------------------//
function generateInkStains() { //创造数据
  let numInks = int(random(5, 7)); //随机生成 5-7 个墨团，位置随机
  for (let i = 0; i < numInks; i++) {
    inkStains.push(new InkStain(random(width), random(height)));
  }
}

function drawInkStains() { //展示数据
  for (let ink of inkStains) {
    ink.display();
  }
}

class InkStain {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = random(100, 250); // 墨迹大小
    this.noiseSeed = random(1000);
  }

  display() { //核心逻辑：用循环 + map 制造渐变, step = 3: 每隔 3 像素画一圈
    noStroke();
    for (let r = this.radius; r > 0; r -= 12) { //透明度控制：越靠近中心(r小)，单层的透明度稍微高一点点
      let alpha = map(r, 0, this.radius, 1, 0); //降低单层透明度：2改成1.5
    
      // fill(40, 40, 50, alpha); //底色 -- 水墨色
      fill(50, 100, 90, alpha); //新底色 -- 青色，到底哪个号？？都好丑啊滚。。。。
    
    beginShape(); // 用 noise 画出不规则的边缘，像墨水晕开
    for (let a = 0; a < TWO_PI; a += 0.1) {
      // xoff, yoff 让边缘波动, 不规则，像墨迹晕开
      let xoff = map(cos(a), -1, 1, 0, 2);
      let yoff = map(sin(a), -1, 1, 0, 2);
      //噪点边缘：根据当前的 r 进行缩放. 这样每一层的形状都略有不同, 边缘抖动幅度随半径变小而变小
      let offset = map(noise(this.noiseSeed + xoff, yoff), 0, 1, -10, 10);
      let currentR = r + offset * (r / this.radius); //让边缘的波动随着半径变小而变小，保证中心不乱
      
      let px = this.x + currentR * cos(a); //r画出来是死板的同心圆，用currentR才是晕染的水墨
      let py = this.y + currentR * sin(a);
      vertex(px, py);
    }
    endShape(CLOSE);
    }
  }
}