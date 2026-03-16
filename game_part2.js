// ============================================================
// EcoMission Game — Part 2: Scene Classes
// ============================================================

// ---- Utility Functions ----

function createButton(scene, x, y, w, h, label, color, cb) {
  var container = scene.add.container(x, y);
  var bg = scene.add.graphics();
  bg.fillStyle(color, 1);
  bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
  var txt = scene.add.text(0, 0, label, {
    fontFamily: 'Poppins', fontSize: Math.max(14, Math.min(w * 0.09, 20)) + 'px',
    fontStyle: '700', color: '#ffffff', align: 'center'
  }).setOrigin(0.5);
  container.add([bg, txt]);
  container.setSize(w, h);
  container.setInteractive(new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h), Phaser.Geom.Rectangle.Contains);
  container.on('pointerdown', function () {
    scene.tweens.add({
      targets: container, scaleX: 0.95, scaleY: 0.95,
      duration: 50, yoyo: true, onComplete: cb
    });
  });
  return container;
}

function createParticleBurst(scene, x, y, color) {
  for (var i = 0; i < 12; i++) {
    var p = scene.add.graphics();
    p.fillStyle(color, 1);
    p.fillCircle(0, 0, Phaser.Math.Between(3, 6));
    p.setPosition(x, y);
    p.setDepth(90);
    var angle = (i / 12) * Math.PI * 2;
    var dist = Phaser.Math.Between(40, 90);
    scene.tweens.add({
      targets: p,
      x: x + Math.cos(angle) * dist,
      y: y + Math.sin(angle) * dist,
      alpha: 0, scaleX: 0.1, scaleY: 0.1,
      duration: 500, ease: 'Power2',
      onComplete: function () { p.destroy(); }
    });
  }
}

function showFactModal(scene, fact, cb) {
  var W = scene.cameras.main.width;
  var H = scene.cameras.main.height;
  var overlay = scene.add.graphics().setDepth(200);
  overlay.fillStyle(0x000000, 0.7);
  overlay.fillRect(0, 0, W, H);
  var mW = Math.min(W * 0.88, 360);
  var mH = Math.min(H * 0.38, 280);
  var mx = W / 2 - mW / 2;
  var my = H / 2 - mH / 2;
  var box = scene.add.graphics().setDepth(201);
  box.fillStyle(0x16213e, 1);
  box.fillRoundedRect(mx, my, mW, mH, 16);
  box.lineStyle(2, 0x4CAF50, 1);
  box.strokeRoundedRect(mx, my, mW, mH, 16);
  var icon = scene.add.text(W / 2, my + 28, '🌍', { fontSize: '30px' }).setOrigin(0.5).setDepth(202);
  var title = scene.add.text(W / 2, my + 62, 'Tahukah Kamu?', {
    fontFamily: 'Poppins', fontSize: '18px', fontStyle: '700', color: '#4CAF50'
  }).setOrigin(0.5).setDepth(202);
  var body = scene.add.text(W / 2, my + mH / 2 + 10, fact, {
    fontFamily: 'Poppins', fontSize: '13px', color: '#e0e0e0',
    wordWrap: { width: mW - 36 }, align: 'center', lineSpacing: 4
  }).setOrigin(0.5).setDepth(202);
  var items = [overlay, box, icon, title, body];
  var btn = createButton(scene, W / 2, my + mH - 32, 120, 36, 'Lanjut', 0x4CAF50, function () {
    items.forEach(function (o) { o.destroy(); });
    btn.destroy();
    if (cb) cb();
  });
  btn.setDepth(202);
  items.push(btn);
}

function showGameOverModal(scene, message, retryKey) {
  var W = scene.cameras.main.width;
  var H = scene.cameras.main.height;
  var overlay = scene.add.graphics().setDepth(200);
  overlay.fillStyle(0x000000, 0.75);
  overlay.fillRect(0, 0, W, H);
  var mW = Math.min(W * 0.88, 360);
  var mH = Math.min(H * 0.42, 300);
  var mx = W / 2 - mW / 2;
  var my = H / 2 - mH / 2;
  var box = scene.add.graphics().setDepth(201);
  box.fillStyle(0x16213e, 1);
  box.fillRoundedRect(mx, my, mW, mH, 16);
  box.lineStyle(2, 0xff5252, 1);
  box.strokeRoundedRect(mx, my, mW, mH, 16);
  var icon = scene.add.text(W / 2, my + 28, '😔', { fontSize: '32px' }).setOrigin(0.5).setDepth(202);
  var title = scene.add.text(W / 2, my + 65, 'Game Over', {
    fontFamily: 'Poppins', fontSize: '20px', fontStyle: '700', color: '#ff5252'
  }).setOrigin(0.5).setDepth(202);
  var body = scene.add.text(W / 2, my + mH / 2, message, {
    fontFamily: 'Poppins', fontSize: '13px', color: '#e0e0e0',
    wordWrap: { width: mW - 36 }, align: 'center', lineSpacing: 4
  }).setOrigin(0.5).setDepth(202);
  var items = [overlay, box, icon, title, body];
  var retryBtn = createButton(scene, W / 2 - 70, my + mH - 36, 120, 36, 'Coba Lagi', 0x4CAF50, function () {
    items.forEach(function (o) { o.destroy(); });
    retryBtn.destroy();
    menuBtn.destroy();
    scene.scene.start(retryKey || 'MenuScene');
  });
  retryBtn.setDepth(202);
  var menuBtn = createButton(scene, W / 2 + 70, my + mH - 36, 120, 36, 'Menu', 0x9E9E9E, function () {
    items.forEach(function (o) { o.destroy(); });
    retryBtn.destroy();
    menuBtn.destroy();
    scene.scene.start('MenuScene');
  });
  menuBtn.setDepth(202);
}

// ============================================================
// MenuScene
// ============================================================
class MenuScene extends Phaser.Scene {
  constructor() { super({ key: 'MenuScene' }); }

  create() {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;

    this.game.scoreManager = new EcoScoreManager();
    this.game.scoreManager.load();

    var header = document.getElementById('ui-header');
    var bottomNav = document.getElementById('ui-bottom-nav');
    if (header) header.style.display = 'none';
    if (bottomNav) bottomNav.style.display = 'none';

    var bg = this.add.graphics();
    bg.fillStyle(0x0a1628, 1);
    bg.fillRect(0, 0, W, H);

    this._circles = [];
    for (var i = 0; i < 15; i++) {
      var c = this.add.graphics();
      var r = Phaser.Math.Between(8, 35);
      var a = Phaser.Math.FloatBetween(0.06, 0.18);
      c.fillStyle(0x4CAF50, a);
      c.fillCircle(0, 0, r);
      var sx = Phaser.Math.Between(0, W);
      var sy = Phaser.Math.Between(0, H);
      c.setPosition(sx, sy);
      this.tweens.add({
        targets: c,
        x: sx + Phaser.Math.Between(-120, 120),
        y: sy + Phaser.Math.Between(-120, 120),
        duration: Phaser.Math.Between(4000, 7000),
        yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
      });
      this._circles.push(c);
    }

    this.add.text(W / 2, H * 0.18, '🌿 EcoMission', {
      fontFamily: 'Poppins', fontSize: Math.min(W * 0.1, 48) + 'px',
      fontStyle: '700', color: '#4CAF50', align: 'center'
    }).setOrigin(0.5);

    this.add.text(W / 2, H * 0.26, 'Selamatkan Kota Hijau!', {
      fontFamily: 'Poppins', fontSize: Math.min(W * 0.05, 22) + 'px',
      color: '#e0e0e0', align: 'center'
    }).setOrigin(0.5);

    var self = this;
    var btnW = Math.min(W * 0.7, 260);
    var btnH = 50;

    createButton(this, W / 2, H * 0.42, btnW, btnH, 'MULAI', 0x4CAF50, function () {
      var h = document.getElementById('ui-header');
      var bn = document.getElementById('ui-bottom-nav');
      if (h) h.style.display = '';
      if (bn) bn.style.display = '';
      self.scene.start('Level1Scene');
    });

    createButton(this, W / 2, H * 0.54, btnW, btnH, 'Tantangan Harian', 0x2196F3, function () {
      var levels = ['Level1Scene', 'Level2Scene', 'Level3Scene'];
      var seed = (typeof DAILY_SEEDS !== 'undefined') ? DAILY_SEEDS : new Date().getDate();
      var idx = Math.abs(seed) % levels.length;
      var h = document.getElementById('ui-header');
      var bn = document.getElementById('ui-bottom-nav');
      if (h) h.style.display = '';
      if (bn) bn.style.display = '';
      self.scene.start(levels[idx]);
    });

    createButton(this, W / 2, H * 0.66, btnW, btnH, 'Profil', 0x9C27B0, function () {
      self.scene.start('ProfileScene');
    });

    this.events.once('shutdown', this._shutdown, this);
  }

  _shutdown() {
    if (this._circles) {
      this._circles.forEach(function (c) { c.destroy(); });
      this._circles = null;
    }
  }
}

// ============================================================
// Level1Scene — Pemilahan Sampah
// ============================================================
class Level1Scene extends Phaser.Scene {
  constructor() { super({ key: 'Level1Scene' }); }

  create() {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;

    this.bg = this.add.graphics();
    this.bg.fillStyle(0x0a1628, 1);
    this.bg.fillRect(0, 0, W, H);

    this.add.text(W / 2, 30, 'Pemilahan Sampah', {
      fontFamily: 'Poppins', fontSize: Math.min(W * 0.06, 24) + 'px',
      fontStyle: '700', color: '#4CAF50'
    }).setOrigin(0.5);

    this.correctCount = 0;
    this.remainingItems = WASTE_ITEMS.length;
    this.timeLeft = (GAME_CONFIG.timer && GAME_CONFIG.timer.LEVEL_TIME) || 60;
    this.levelActive = true;

    this.timerText = this.add.text(W - 16, 30, '⏱ ' + this.timeLeft + 's', {
      fontFamily: 'Poppins', fontSize: '16px', fontStyle: '700', color: '#ffd54f'
    }).setOrigin(1, 0.5);

    // --- Bins ---
    var binTypes = [
      { type: 'organik', label: 'Organik', color: 0x4CAF50 },
      { type: 'anorganik', label: 'Anorganik', color: 0x2196F3 },
      { type: 'b3', label: 'B3', color: 0xf44336 }
    ];
    var binW = Math.min((W - 40) / 3 - 10, 110);
    var binH = Math.min(H * 0.14, 90);
    var binY = H - binH / 2 - 36;
    var binStartX = (W - (binW * 3 + 20)) / 2 + binW / 2;
    this.bins = [];

    binTypes.forEach(function (bt, i) {
      var bx = binStartX + i * (binW + 10);
      var g = self.add.graphics();
      g.fillStyle(bt.color, 0.85);
      g.fillRoundedRect(bx - binW / 2, binY - binH / 2, binW, binH, 10);
      g.lineStyle(2, 0xffffff, 0.3);
      g.strokeRoundedRect(bx - binW / 2, binY - binH / 2, binW, binH, 10);
      self.add.text(bx, binY + 4, bt.label, {
        fontFamily: 'Poppins', fontSize: '13px', fontStyle: '700', color: '#ffffff'
      }).setOrigin(0.5);
      self.bins.push({
        type: bt.type, x: bx, y: binY, w: binW, h: binH
      });
    });

    // --- Waste Items ---
    var cols = 4;
    var rows = 2;
    var itemSize = Math.min((W - 40) / cols - 8, 70);
    var gridW = cols * (itemSize + 8);
    var gridStartX = (W - gridW) / 2 + itemSize / 2 + 4;
    var gridStartY = 80;
    this.wasteContainers = [];
    var typeColors = { organik: 0x66BB6A, anorganik: 0x42A5F5, b3: 0xEF5350 };

    WASTE_ITEMS.forEach(function (item, idx) {
      var col = idx % cols;
      var row = Math.floor(idx / cols);
      var ix = gridStartX + col * (itemSize + 8);
      var iy = gridStartY + row * (itemSize + 16);

      var cont = self.add.container(ix, iy);
      var g = self.add.graphics();
      g.fillStyle(typeColors[item.type] || 0x888888, 0.8);
      g.fillRoundedRect(-itemSize / 2, -itemSize / 2, itemSize, itemSize, 10);
      var emoji = self.add.text(0, -6, item.icon || '♻️', {
        fontSize: Math.round(itemSize * 0.38) + 'px'
      }).setOrigin(0.5);
      var name = self.add.text(0, itemSize / 2 - 12, item.name, {
        fontFamily: 'Poppins', fontSize: '10px', color: '#ffffff',
        align: 'center', wordWrap: { width: itemSize - 6 }
      }).setOrigin(0.5);
      cont.add([g, emoji, name]);
      cont.setSize(itemSize, itemSize);
      cont.setInteractive(new Phaser.Geom.Rectangle(-itemSize / 2, -itemSize / 2, itemSize, itemSize), Phaser.Geom.Rectangle.Contains);
      self.input.setDraggable(cont);
      cont.setData('type', item.type);
      cont.setData('startX', ix);
      cont.setData('startY', iy);
      cont.setData('itemName', item.name);
      self.wasteContainers.push(cont);
    });

    // --- Drag events ---
    this.input.on('drag', function (pointer, obj, dragX, dragY) {
      if (!self.levelActive) return;
      obj.x = dragX;
      obj.y = dragY;
      obj.setDepth(50);
    });

    this.input.on('dragend', function (pointer, obj) {
      if (!self.levelActive) return;
      obj.setDepth(0);
      var placed = false;
      for (var b = 0; b < self.bins.length; b++) {
        var bin = self.bins[b];
        if (obj.x >= bin.x - bin.w / 2 && obj.x <= bin.x + bin.w / 2 &&
            obj.y >= bin.y - bin.h / 2 && obj.y <= bin.y + bin.h / 2) {
          placed = true;
          if (obj.getData('type') === bin.type) {
            createParticleBurst(self, obj.x, obj.y, 0x4CAF50);
            var pts = (GAME_CONFIG.scores && GAME_CONFIG.scores.CORRECT) || 10;
            self.game.scoreManager.addScore(pts);
            self.game.scoreManager.addXP(10);
            self.game.scoreManager.updateUI();
            self.correctCount++;
            self.remainingItems--;
            obj.destroy();
            if (self.remainingItems <= 0) {
              self.onLevelComplete();
            }
          } else {
            var dedPts = (GAME_CONFIG.scores && GAME_CONFIG.scores.WRONG) || 5;
            self.game.scoreManager.deductScore(dedPts);
            self.game.scoreManager.loseLife();
            self.game.scoreManager.updateUI();
            if (self.game.scoreManager.lives !== undefined && self.game.scoreManager.lives <= 0) {
              self.levelActive = false;
              showGameOverModal(self, 'Nyawa habis! Coba lagi untuk menyelamatkan lingkungan.', 'Level1Scene');
              return;
            }
            var startX = obj.getData('startX');
            var startY = obj.getData('startY');
            obj.x = startX;
            obj.y = startY;
            self.tweens.add({
              targets: obj, x: startX + 8, duration: 40,
              yoyo: true, repeat: 5, ease: 'Sine.easeInOut'
            });
          }
          break;
        }
      }
      if (!placed) {
        self.tweens.add({
          targets: obj,
          x: obj.getData('startX'), y: obj.getData('startY'),
          duration: 250, ease: 'Back.easeOut'
        });
      }
    });

    // --- Timer ---
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: function () {
        if (!self.levelActive) return;
        self.timeLeft--;
        self.timerText.setText('⏱ ' + self.timeLeft + 's');
        if (self.game.scoreManager) {
          self.game.scoreManager.timer = self.timeLeft;
          self.game.scoreManager.updateUI();
        }
        if (self.timeLeft <= 0) {
          self.levelActive = false;
          if (self.correctCount >= Math.ceil(WASTE_ITEMS.length * 0.6)) {
            self.onLevelComplete();
          } else {
            showGameOverModal(self, 'Waktu habis! Kamu berhasil memilah ' + self.correctCount + ' dari ' + WASTE_ITEMS.length + ' sampah.', 'Level1Scene');
          }
        }
      },
      repeat: self.timeLeft - 1
    });

    this.events.once('shutdown', this._shutdown, this);
  }

  onLevelComplete() {
    var self = this;
    this.levelActive = false;
    if (this.timerEvent) this.timerEvent.remove();

    if (this.correctCount === WASTE_ITEMS.length) {
      var badge = BADGE_CONDITIONS.find(function (b) {
        return b.name === 'Pahlawan Sampah';
      });
      if (badge && this.game.scoreManager.addBadge) {
        this.game.scoreManager.addBadge('Pahlawan Sampah');
      }
    }

    this.game.scoreManager.save && this.game.scoreManager.save();
    var fact = ENVIRONMENTAL_FACTS[Phaser.Math.Between(0, ENVIRONMENTAL_FACTS.length - 1)];
    showFactModal(this, fact, function () {
      self.scene.start('QuizScene', { nextLevel: 'Level2Scene', currentLevel: 1 });
    });
  }

  _shutdown() {
    if (this.timerEvent) this.timerEvent.remove();
    this.input.removeAllListeners('drag');
    this.input.removeAllListeners('dragend');
  }
}

// ============================================================
// QuizScene — Quiz Between Levels
// ============================================================
class QuizScene extends Phaser.Scene {
  constructor() { super({ key: 'QuizScene' }); }

  init(data) {
    this.nextLevel = (data && data.nextLevel) || 'MenuScene';
    this.currentLevel = (data && data.currentLevel) || 1;
  }

  create() {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;

    this.bg = this.add.graphics();
    this.bg.fillStyle(0x0a1628, 1);
    this.bg.fillRect(0, 0, W, H);

    // Resolve questions
    var rawLevel;
    if (Array.isArray(QUIZ_DATA[0])) {
      rawLevel = QUIZ_DATA[this.currentLevel - 1] || QUIZ_DATA[0] || [];
    } else if (QUIZ_DATA[0] && QUIZ_DATA[0].questions) {
      var found = QUIZ_DATA.find(function (d) { return d.level === self.currentLevel; }) || QUIZ_DATA[0];
      rawLevel = found.questions || [];
    } else {
      rawLevel = QUIZ_DATA.filter(function (q) { return q.level === self.currentLevel; });
      if (rawLevel.length === 0) rawLevel = QUIZ_DATA.slice(0);
    }
    this.questions = rawLevel.slice(0, 5);
    this.currentQ = 0;
    this.quizActive = true;
    this.answered = false;
    this.qObjects = [];
    this.correctAnswers = 0;

    this.showQuestion(0);
    this.events.once('shutdown', this._shutdown, this);
  }

  clearQuestion() {
    this.qObjects.forEach(function (o) { if (o && o.destroy) o.destroy(); });
    this.qObjects = [];
    if (this.qTimer) { this.qTimer.remove(); this.qTimer = null; }
  }

  showQuestion(idx) {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;
    this.clearQuestion();
    this.answered = false;

    if (idx >= this.questions.length) {
      this.onQuizEnd();
      return;
    }

    var q = this.questions[idx];
    var qTime = (GAME_CONFIG.timer && GAME_CONFIG.timer.QUIZ_TIME) || 15;
    this.qTimeLeft = qTime;

    var progress = this.add.text(W / 2, 24, 'Soal ' + (idx + 1) + ' / ' + this.questions.length, {
      fontFamily: 'Poppins', fontSize: '14px', color: '#9E9E9E'
    }).setOrigin(0.5);
    this.qObjects.push(progress);

    this.qTimerText = this.add.text(W - 16, 24, '⏱ ' + this.qTimeLeft + 's', {
      fontFamily: 'Poppins', fontSize: '15px', fontStyle: '700', color: '#ffd54f'
    }).setOrigin(1, 0.5);
    this.qObjects.push(this.qTimerText);

    var qText = this.add.text(W / 2, H * 0.15, q.question, {
      fontFamily: 'Poppins', fontSize: Math.min(W * 0.045, 18) + 'px',
      fontStyle: '700', color: '#ffffff',
      wordWrap: { width: W - 48 }, align: 'center', lineSpacing: 4
    }).setOrigin(0.5, 0);
    this.qObjects.push(qText);

    var options = q.options || q.answers || [];
    var btnW = Math.min(W * 0.85, 320);
    var btnH = 46;
    var startY = H * 0.38;
    var gap = btnH + 14;

    options.forEach(function (opt, oi) {
      var by = startY + oi * gap;
      var cont = self.add.container(W / 2, by);
      var bg = self.add.graphics();
      bg.fillStyle(0x16213e, 1);
      bg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
      bg.lineStyle(2, 0x3949AB, 0.6);
      bg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
      var label = self.add.text(0, 0, opt, {
        fontFamily: 'Poppins', fontSize: '14px', color: '#e0e0e0',
        wordWrap: { width: btnW - 24 }, align: 'center'
      }).setOrigin(0.5);
      cont.add([bg, label]);
      cont.setSize(btnW, btnH);
      cont.setInteractive(new Phaser.Geom.Rectangle(-btnW / 2, -btnH / 2, btnW, btnH), Phaser.Geom.Rectangle.Contains);
      cont.on('pointerdown', function () { self.handleAnswer(oi, q, cont, bg, btnW, btnH); });
      self.qObjects.push(cont);
    });

    // Per-question timer
    this.qTimer = this.time.addEvent({
      delay: 1000,
      callback: function () {
        if (self.answered || !self.quizActive) return;
        self.qTimeLeft--;
        if (self.qTimerText && self.qTimerText.active) {
          self.qTimerText.setText('⏱ ' + self.qTimeLeft + 's');
        }
        if (self.qTimeLeft <= 0) {
          self.answered = true;
          var dedPts = (GAME_CONFIG.scores && GAME_CONFIG.scores.QUIZ_WRONG) || 5;
          self.game.scoreManager.deductScore(dedPts);
          self.game.scoreManager.updateUI();
          self.time.delayedCall(800, function () { self.nextQuestion(); });
        }
      },
      repeat: qTime - 1
    });
  }

  handleAnswer(selected, q, container, bgGraphics, btnW, btnH) {
    if (this.answered || !this.quizActive) return;
    this.answered = true;
    if (this.qTimer) this.qTimer.remove();

    var correct = q.correct !== undefined ? q.correct : q.correctIndex;
    var self = this;

    if (selected === correct) {
      this.correctAnswers++;
      var pts = (GAME_CONFIG.scores && GAME_CONFIG.scores.QUIZ_CORRECT) || 15;
      this.game.scoreManager.addScore(pts);
      this.game.scoreManager.addXP(10);
      // Green flash
      bgGraphics.clear();
      bgGraphics.fillStyle(0x4CAF50, 1);
      bgGraphics.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
      this.tweens.add({
        targets: container, scaleX: 1.05, scaleY: 1.05,
        duration: 120, yoyo: true
      });
    } else {
      var ded = (GAME_CONFIG.scores && GAME_CONFIG.scores.QUIZ_WRONG) || 5;
      this.game.scoreManager.deductScore(ded);
      // Red flash + shake
      bgGraphics.clear();
      bgGraphics.fillStyle(0xf44336, 1);
      bgGraphics.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
      this.tweens.add({
        targets: container, x: container.x + 6,
        duration: 40, yoyo: true, repeat: 4
      });
    }
    this.game.scoreManager.updateUI();
    this.time.delayedCall(1000, function () { self.nextQuestion(); });
  }

  nextQuestion() {
    this.currentQ++;
    this.showQuestion(this.currentQ);
  }

  onQuizEnd() {
    var self = this;
    this.quizActive = false;
    this.clearQuestion();
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;

    var threshold = 0;
    if (GAME_CONFIG.unlockScores) {
      if (Array.isArray(GAME_CONFIG.unlockScores)) {
        threshold = GAME_CONFIG.unlockScores[this.currentLevel] || 0;
      } else {
        threshold = GAME_CONFIG.unlockScores['level' + (this.currentLevel + 1)] || 0;
      }
    }

    var score = this.game.scoreManager.score || 0;
    this.game.scoreManager.save && this.game.scoreManager.save();

    if (score >= threshold) {
      if (this.scene.get(this.nextLevel)) {
        this.scene.start(this.nextLevel);
      } else {
        showFactModal(this, 'Selamat! Kamu telah menyelesaikan semua level yang tersedia! 🎉', function () {
          self.scene.start('MenuScene');
        });
      }
    } else {
      showGameOverModal(this,
        'Skor kamu (' + score + ') belum mencapai target (' + threshold + '). Tingkatkan skormu untuk membuka level berikutnya!',
        'Level1Scene'
      );
    }
  }

  _shutdown() {
    this.quizActive = false;
    this.clearQuestion();
  }
}

// ============================================================
// Level2Scene — Polusi Udara
// ============================================================
class Level2Scene extends Phaser.Scene {
  constructor() { super({ key: 'Level2Scene' }); }

  create() {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;

    // Background
    var bg = this.add.graphics();
    bg.fillStyle(0x0a1628, 1);
    bg.fillRect(0, 0, W, H);

    // City skyline
    this.drawSkyline(W, H);

    // Smog overlay
    this.smog = this.add.graphics();
    this.smog.fillStyle(0x888888, 1);
    this.smog.fillRect(0, 0, W, H * 0.65);
    this.smog.alpha = 0.8;
    this.smog.setDepth(5);

    // Title
    this.add.text(W / 2, 28, 'Polusi Udara', {
      fontFamily: 'Poppins', fontSize: Math.min(W * 0.06, 24) + 'px',
      fontStyle: '700', color: '#4CAF50'
    }).setOrigin(0.5).setDepth(10);

    this.add.text(W / 2, 54, 'Pilih 3 kebijakan untuk mengurangi polusi', {
      fontFamily: 'Poppins', fontSize: '12px', color: '#bdbdbd'
    }).setOrigin(0.5).setDepth(10);

    // Policy cards
    this.selectedPolicies = [];
    this.cardContainers = [];
    var cardCols = 2;
    var cardW = Math.min((W - 48) / cardCols - 6, 170);
    var cardH = 88;
    var gridStartX = (W - (cardW * cardCols + 12)) / 2 + cardW / 2;
    var gridStartY = 82;
    var gap = 10;

    POLICY_OPTIONS.forEach(function (policy, idx) {
      var col = idx % cardCols;
      var row = Math.floor(idx / cardCols);
      var cx = gridStartX + col * (cardW + gap);
      var cy = gridStartY + row * (cardH + gap) + cardH / 2;

      var cont = self.add.container(cx, cy).setDepth(10);
      var cardBg = self.add.graphics();
      cardBg.fillStyle(0x16213e, 1);
      cardBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
      cardBg.lineStyle(2, 0x3949AB, 0.5);
      cardBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);

      var nameText = self.add.text(0, -cardH / 2 + 14, policy.name, {
        fontFamily: 'Poppins', fontSize: '12px', fontStyle: '700', color: '#ffffff',
        wordWrap: { width: cardW - 16 }, align: 'center'
      }).setOrigin(0.5, 0);
      var descText = self.add.text(0, -2, policy.description, {
        fontFamily: 'Poppins', fontSize: '9px', color: '#bdbdbd',
        wordWrap: { width: cardW - 16 }, align: 'center', lineSpacing: 2
      }).setOrigin(0.5, 0);

      cont.add([cardBg, nameText, descText]);
      cont.setSize(cardW, cardH);
      cont.setInteractive(new Phaser.Geom.Rectangle(-cardW / 2, -cardH / 2, cardW, cardH), Phaser.Geom.Rectangle.Contains);
      cont.setData('policy', policy);
      cont.setData('selected', false);
      cont.setData('bg', cardBg);
      cont.setData('cardW', cardW);
      cont.setData('cardH', cardH);

      cont.on('pointerdown', function () {
        if (cont.getData('selected')) {
          cont.setData('selected', false);
          var si = self.selectedPolicies.indexOf(policy);
          if (si !== -1) self.selectedPolicies.splice(si, 1);
          cardBg.clear();
          cardBg.fillStyle(0x16213e, 1);
          cardBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
          cardBg.lineStyle(2, 0x3949AB, 0.5);
          cardBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
        } else {
          if (self.selectedPolicies.length >= 3) return;
          cont.setData('selected', true);
          self.selectedPolicies.push(policy);
          cardBg.clear();
          cardBg.fillStyle(0x16213e, 1);
          cardBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
          cardBg.lineStyle(3, 0x4CAF50, 1);
          cardBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
        }
        if (self.selCountText) {
          self.selCountText.setText('Dipilih: ' + self.selectedPolicies.length + ' / 3');
        }
      });
      self.cardContainers.push(cont);
    });

    // Selection count
    this.selCountText = this.add.text(W / 2, gridStartY + Math.ceil(POLICY_OPTIONS.length / cardCols) * (cardH + gap) + 10,
      'Dipilih: 0 / 3', {
        fontFamily: 'Poppins', fontSize: '13px', color: '#ffd54f'
      }).setOrigin(0.5).setDepth(10);

    // Submit button
    var submitY = this.selCountText.y + 40;
    this.submitBtn = createButton(this, W / 2, submitY, Math.min(W * 0.65, 240), 46, 'Terapkan Kebijakan', 0x4CAF50, function () {
      self.onSubmit();
    });
    this.submitBtn.setDepth(10);

    this.events.once('shutdown', this._shutdown, this);
  }

  drawSkyline(W, H) {
    var skyline = this.add.graphics().setDepth(1);
    skyline.fillStyle(0x1a1a2e, 1);
    skyline.fillRect(0, H * 0.82, W, H * 0.18);
    var buildings = [
      { x: 0.04, w: 0.13, h: 0.22 },
      { x: 0.19, w: 0.14, h: 0.32 },
      { x: 0.36, w: 0.11, h: 0.18 },
      { x: 0.50, w: 0.16, h: 0.28 },
      { x: 0.68, w: 0.12, h: 0.20 },
      { x: 0.83, w: 0.14, h: 0.26 }
    ];
    var baseY = H * 0.82;
    this.buildingRects = [];
    var self = this;
    buildings.forEach(function (b) {
      var bx = b.x * W;
      var bw = b.w * W;
      var bh = b.h * H;
      skyline.fillStyle(0x1b2838, 1);
      skyline.fillRect(bx, baseY - bh, bw, bh);
      skyline.fillStyle(0xffd54f, 0.5);
      for (var wy = baseY - bh + 10; wy < baseY - 8; wy += 18) {
        for (var wx = bx + 8; wx < bx + bw - 8; wx += 14) {
          skyline.fillRect(wx, wy, 5, 7);
        }
      }
      self.buildingRects.push({ x: bx, y: baseY - bh, w: bw, h: bh });
    });
    this.skylineGfx = skyline;
  }

  onSubmit() {
    var self = this;
    if (this.selectedPolicies.length !== 3) {
      if (this.selCountText) {
        this.tweens.add({
          targets: this.selCountText, scaleX: 1.15, scaleY: 1.15,
          duration: 100, yoyo: true, repeat: 2
        });
      }
      return;
    }

    // Disable further interaction
    this.cardContainers.forEach(function (c) { c.disableInteractive(); });
    this.submitBtn.disableInteractive();

    var totalImpact = 0;
    this.selectedPolicies.forEach(function (p) { totalImpact += p.eco_impact; });

    var alphaChange = totalImpact / 50;
    var newAlpha = Phaser.Math.Clamp(0.8 - alphaChange, 0, 1);

    // Score
    var absImpact = Math.abs(totalImpact);
    if (totalImpact > 0) {
      this.game.scoreManager.addScore(absImpact * 5);
    } else if (totalImpact < 0) {
      this.game.scoreManager.deductScore(absImpact * 3);
    }
    this.game.scoreManager.addXP(15);
    this.game.scoreManager.updateUI();

    var W = this.cameras.main.width;
    var H = this.cameras.main.height;

    this.tweens.add({
      targets: this.smog, alpha: newAlpha, duration: 2000, ease: 'Power2',
      onComplete: function () {
        // Green tint on buildings if positive
        if (totalImpact > 0) {
          var greenOverlay = self.add.graphics().setDepth(4);
          greenOverlay.fillStyle(0x4CAF50, 0.18);
          greenOverlay.fillRect(0, H * 0.5, W, H * 0.5);
          greenOverlay.alpha = 0;
          self.tweens.add({
            targets: greenOverlay, alpha: 1, duration: 1000,
            onComplete: function () {
              self.showEndFact();
            }
          });
        } else {
          self.showEndFact();
        }
      }
    });
  }

  showEndFact() {
    var self = this;
    this.game.scoreManager.save && this.game.scoreManager.save();
    var fact = ENVIRONMENTAL_FACTS[Phaser.Math.Between(0, ENVIRONMENTAL_FACTS.length - 1)];
    showFactModal(this, fact, function () {
      self.scene.start('QuizScene', { nextLevel: 'Level3Scene', currentLevel: 2 });
    });
  }

  _shutdown() {
    this.cardContainers = [];
    this.selectedPolicies = [];
  }
}

// ============================================================
// Level3Scene — Pencemaran Air
// ============================================================
class Level3Scene extends Phaser.Scene {
  constructor() { super({ key: 'Level3Scene' }); }

  create() {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;

    this.bg = this.add.graphics();
    this.bg.fillStyle(0x0a1628, 1);
    this.bg.fillRect(0, 0, W, H);

    this.add.text(W / 2, 28, 'Pencemaran Air', {
      fontFamily: 'Poppins', fontSize: Math.min(W * 0.06, 24) + 'px',
      fontStyle: '700', color: '#4CAF50'
    }).setOrigin(0.5);

    this.ROWS = 4;
    this.COLS = 4;
    this.CLEAN = 0;
    this.POLLUTED = 1;
    this.movesLeft = 15;
    this.timeLeft = (GAME_CONFIG.timer && GAME_CONFIG.timer.LEVEL_TIME) || 60;
    this.levelActive = true;
    this.selectedTile = null;
    this.processing = false;

    // Info texts
    this.movesText = this.add.text(16, 56, '🔄 Langkah: ' + this.movesLeft, {
      fontFamily: 'Poppins', fontSize: '14px', fontStyle: '700', color: '#e0e0e0'
    });
    this.timerText = this.add.text(W - 16, 56, '⏱ ' + this.timeLeft + 's', {
      fontFamily: 'Poppins', fontSize: '14px', fontStyle: '700', color: '#ffd54f'
    }).setOrigin(1, 0);

    // Initialize grid data: ~60% polluted
    this.grid = [];
    for (var r = 0; r < this.ROWS; r++) {
      this.grid[r] = [];
      for (var c = 0; c < this.COLS; c++) {
        this.grid[r][c] = Math.random() < 0.6 ? this.POLLUTED : this.CLEAN;
      }
    }

    // Remove initial matches to avoid auto-clears
    this.removeInitialMatches();

    // Calculate tile layout
    var tileGap = 8;
    var maxTileSize = Math.min((W - 48 - tileGap * (this.COLS - 1)) / this.COLS, (H * 0.55) / this.ROWS);
    this.tileSize = Math.min(maxTileSize, 72);
    var gridPixelW = this.COLS * this.tileSize + (this.COLS - 1) * tileGap;
    var gridPixelH = this.ROWS * this.tileSize + (this.ROWS - 1) * tileGap;
    this.gridOffsetX = (W - gridPixelW) / 2;
    this.gridOffsetY = 90;
    this.tileGap = tileGap;

    // Draw grid
    this.tiles = [];
    this.highlightGfx = null;
    this.drawGrid();

    // Clean percentage display
    this.pctText = this.add.text(W / 2, this.gridOffsetY + gridPixelH + 20, '', {
      fontFamily: 'Poppins', fontSize: '14px', fontStyle: '700', color: '#2196F3'
    }).setOrigin(0.5);
    this.updatePercentText();

    // Timer
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: function () {
        if (!self.levelActive) return;
        self.timeLeft--;
        self.timerText.setText('⏱ ' + self.timeLeft + 's');
        if (self.game.scoreManager) {
          self.game.scoreManager.timer = self.timeLeft;
          self.game.scoreManager.updateUI();
        }
        if (self.timeLeft <= 0) {
          self.onLose('Waktu habis!');
        }
      },
      repeat: self.timeLeft - 1
    });

    this.events.once('shutdown', this._shutdown, this);
  }

  removeInitialMatches() {
    var changed = true;
    while (changed) {
      changed = false;
      for (var r = 0; r < this.ROWS; r++) {
        for (var c = 0; c < this.COLS; c++) {
          // Check right
          if (c <= this.COLS - 3 && this.grid[r][c] === this.grid[r][c + 1] && this.grid[r][c + 1] === this.grid[r][c + 2]) {
            this.grid[r][c] = this.grid[r][c] === this.CLEAN ? this.POLLUTED : this.CLEAN;
            changed = true;
          }
          // Check down
          if (r <= this.ROWS - 3 && this.grid[r][c] === this.grid[r + 1][c] && this.grid[r + 1][c] === this.grid[r + 2][c]) {
            this.grid[r][c] = this.grid[r][c] === this.CLEAN ? this.POLLUTED : this.CLEAN;
            changed = true;
          }
        }
      }
    }
  }

  tilePos(r, c) {
    return {
      x: this.gridOffsetX + c * (this.tileSize + this.tileGap) + this.tileSize / 2,
      y: this.gridOffsetY + r * (this.tileSize + this.tileGap) + this.tileSize / 2
    };
  }

  drawGrid() {
    var self = this;
    // Destroy old tiles
    if (this.tiles.length) {
      this.tiles.forEach(function (row) {
        row.forEach(function (t) { if (t) t.destroy(); });
      });
    }
    this.tiles = [];

    for (var r = 0; r < this.ROWS; r++) {
      this.tiles[r] = [];
      for (var c = 0; c < this.COLS; c++) {
        var pos = this.tilePos(r, c);
        var cont = this.add.container(pos.x, pos.y);
        var g = this.add.graphics();
        var color = this.grid[r][c] === this.CLEAN ? 0x2196F3 : 0x795548;
        g.fillStyle(color, 1);
        g.fillRoundedRect(-this.tileSize / 2, -this.tileSize / 2, this.tileSize, this.tileSize, 8);

        var emoji = this.add.text(0, 0,
          this.grid[r][c] === this.CLEAN ? '💧' : '🟫', {
            fontSize: Math.round(this.tileSize * 0.4) + 'px'
          }).setOrigin(0.5);

        cont.add([g, emoji]);
        cont.setSize(this.tileSize, this.tileSize);
        cont.setInteractive(new Phaser.Geom.Rectangle(-this.tileSize / 2, -this.tileSize / 2, this.tileSize, this.tileSize), Phaser.Geom.Rectangle.Contains);
        cont.setData('row', r);
        cont.setData('col', c);
        cont.on('pointerdown', function () {
          self.handleTileTap(this.getData('row'), this.getData('col'));
        });
        this.tiles[r][c] = cont;
      }
    }
  }

  handleTileTap(r, c) {
    if (!this.levelActive || this.processing) return;

    if (this.selectedTile === null) {
      this.selectedTile = { r: r, c: c };
      this.showHighlight(r, c);
    } else if (this.selectedTile.r === r && this.selectedTile.c === c) {
      this.selectedTile = null;
      this.clearHighlight();
    } else if (this.isAdjacent(this.selectedTile.r, this.selectedTile.c, r, c)) {
      this.clearHighlight();
      this.doSwap(this.selectedTile.r, this.selectedTile.c, r, c);
      this.selectedTile = null;
    } else {
      this.clearHighlight();
      this.selectedTile = { r: r, c: c };
      this.showHighlight(r, c);
    }
  }

  isAdjacent(r1, c1, r2, c2) {
    return (Math.abs(r1 - r2) + Math.abs(c1 - c2)) === 1;
  }

  showHighlight(r, c) {
    this.clearHighlight();
    var pos = this.tilePos(r, c);
    this.highlightGfx = this.add.graphics().setDepth(20);
    this.highlightGfx.lineStyle(3, 0xFFEB3B, 1);
    this.highlightGfx.strokeRoundedRect(
      pos.x - this.tileSize / 2 - 2, pos.y - this.tileSize / 2 - 2,
      this.tileSize + 4, this.tileSize + 4, 10);
  }

  clearHighlight() {
    if (this.highlightGfx) { this.highlightGfx.destroy(); this.highlightGfx = null; }
  }

  doSwap(r1, c1, r2, c2) {
    var self = this;
    this.processing = true;
    this.movesLeft--;
    this.movesText.setText('🔄 Langkah: ' + this.movesLeft);

    // Swap data
    var tmp = this.grid[r1][c1];
    this.grid[r1][c1] = this.grid[r2][c2];
    this.grid[r2][c2] = tmp;

    // Animate swap
    var tile1 = this.tiles[r1][c1];
    var tile2 = this.tiles[r2][c2];
    var pos1 = this.tilePos(r1, c1);
    var pos2 = this.tilePos(r2, c2);

    this.tweens.add({
      targets: tile1, x: pos2.x, y: pos2.y, duration: 200, ease: 'Power2'
    });
    this.tweens.add({
      targets: tile2, x: pos1.x, y: pos1.y, duration: 200, ease: 'Power2',
      onComplete: function () {
        // Swap tile references
        self.tiles[r1][c1] = tile2;
        self.tiles[r2][c2] = tile1;
        tile1.setData('row', r2);
        tile1.setData('col', c2);
        tile2.setData('row', r1);
        tile2.setData('col', c1);

        var matches = self.findMatches();
        if (matches.size > 0) {
          self.processMatches(matches);
        } else {
          // Swap back
          tmp = self.grid[r1][c1];
          self.grid[r1][c1] = self.grid[r2][c2];
          self.grid[r2][c2] = tmp;

          self.tweens.add({
            targets: tile2, x: pos2.x, y: pos2.y, duration: 200, ease: 'Power2'
          });
          self.tweens.add({
            targets: tile1, x: pos1.x, y: pos1.y, duration: 200, ease: 'Power2',
            onComplete: function () {
              self.tiles[r1][c1] = tile1;
              self.tiles[r2][c2] = tile2;
              tile1.setData('row', r1);
              tile1.setData('col', c1);
              tile2.setData('row', r2);
              tile2.setData('col', c2);
              self.movesLeft++; // refund move for invalid swap
              self.movesText.setText('🔄 Langkah: ' + self.movesLeft);
              self.processing = false;
            }
          });
        }
      }
    });
  }

  findMatches() {
    var matches = new Set();
    var r, c;
    // Check rows
    for (r = 0; r < this.ROWS; r++) {
      for (c = 0; c <= this.COLS - 3; c++) {
        if (this.grid[r][c] === this.grid[r][c + 1] && this.grid[r][c + 1] === this.grid[r][c + 2]) {
          matches.add(r + ',' + c);
          matches.add(r + ',' + (c + 1));
          matches.add(r + ',' + (c + 2));
        }
      }
    }
    // Check columns
    for (c = 0; c < this.COLS; c++) {
      for (r = 0; r <= this.ROWS - 3; r++) {
        if (this.grid[r][c] === this.grid[r + 1][c] && this.grid[r + 1][c] === this.grid[r + 2][c]) {
          matches.add(r + ',' + c);
          matches.add((r + 1) + ',' + c);
          matches.add((r + 2) + ',' + c);
        }
      }
    }
    return matches;
  }

  processMatches(matches) {
    var self = this;
    var matchArr = [];
    matches.forEach(function (key) {
      var parts = key.split(',');
      matchArr.push({ r: parseInt(parts[0]), c: parseInt(parts[1]) });
    });

    // Score for matched tiles
    var pts = matchArr.length * ((GAME_CONFIG.scores && GAME_CONFIG.scores.CORRECT) || 10);
    this.game.scoreManager.addScore(pts);
    this.game.scoreManager.addXP(matchArr.length * 2);
    this.game.scoreManager.updateUI();

    // Animate matched tiles: scale to 0 + ripple
    var animCount = matchArr.length;
    var animDone = 0;

    matchArr.forEach(function (m) {
      var tile = self.tiles[m.r][m.c];
      var pos = self.tilePos(m.r, m.c);

      // Ripple
      var ripple = self.add.graphics().setDepth(25);
      ripple.lineStyle(2, 0x2196F3, 1);
      ripple.strokeCircle(0, 0, self.tileSize * 0.3);
      ripple.setPosition(pos.x, pos.y);
      self.tweens.add({
        targets: ripple, scaleX: 2.5, scaleY: 2.5, alpha: 0,
        duration: 400, onComplete: function () { ripple.destroy(); }
      });

      // Tile disappear
      if (tile) {
        self.tweens.add({
          targets: tile, scaleX: 0, scaleY: 0, duration: 300,
          onComplete: function () {
            tile.destroy();
            self.tiles[m.r][m.c] = null;
            animDone++;
            if (animDone >= animCount) {
              self.cascade();
            }
          }
        });
      } else {
        animDone++;
        if (animDone >= animCount) {
          self.cascade();
        }
      }

      self.grid[m.r][m.c] = -1; // mark empty
    });
  }

  cascade() {
    var self = this;
    // Gravity: move tiles down in each column
    for (var c = 0; c < this.COLS; c++) {
      var writeRow = this.ROWS - 1;
      for (var r = this.ROWS - 1; r >= 0; r--) {
        if (this.grid[r][c] !== -1) {
          if (writeRow !== r) {
            this.grid[writeRow][c] = this.grid[r][c];
            this.grid[r][c] = -1;
          }
          writeRow--;
        }
      }
      // Fill top with clean tiles
      for (var rr = writeRow; rr >= 0; rr--) {
        this.grid[rr][c] = this.CLEAN;
      }
    }

    // Redraw entire grid after short delay
    this.time.delayedCall(100, function () {
      self.drawGrid();
      self.updatePercentText();

      // Check for cascading matches
      var newMatches = self.findMatches();
      if (newMatches.size > 0) {
        self.time.delayedCall(300, function () {
          self.processMatches(newMatches);
        });
      } else {
        self.processing = false;
        self.checkEndConditions();
      }
    });
  }

  updatePercentText() {
    var clean = 0;
    for (var r = 0; r < this.ROWS; r++) {
      for (var c = 0; c < this.COLS; c++) {
        if (this.grid[r][c] === this.CLEAN) clean++;
      }
    }
    var pct = Math.round((clean / (this.ROWS * this.COLS)) * 100);
    this.pctText.setText('💧 Air Bersih: ' + pct + '%');
    if (pct >= 80) {
      this.pctText.setColor('#4CAF50');
    } else {
      this.pctText.setColor('#2196F3');
    }
  }

  checkEndConditions() {
    if (!this.levelActive) return;

    // Win check: 80%+ clean
    var clean = 0;
    for (var r = 0; r < this.ROWS; r++) {
      for (var c = 0; c < this.COLS; c++) {
        if (this.grid[r][c] === this.CLEAN) clean++;
      }
    }
    var pct = clean / (this.ROWS * this.COLS);

    if (pct >= 0.8) {
      this.onWin();
      return;
    }

    // Lose check: no moves left
    if (this.movesLeft <= 0) {
      this.onLose('Langkah habis! Air bersih: ' + Math.round(pct * 100) + '%');
    }
  }

  onWin() {
    var self = this;
    this.levelActive = false;
    if (this.timerEvent) this.timerEvent.remove();

    var bonusPts = this.movesLeft * 5 + this.timeLeft * 2;
    this.game.scoreManager.addScore(bonusPts);
    this.game.scoreManager.addXP(25);
    this.game.scoreManager.updateUI();
    this.game.scoreManager.save && this.game.scoreManager.save();

    createParticleBurst(this, this.cameras.main.width / 2, this.cameras.main.height / 2, 0x2196F3);

    var fact = ENVIRONMENTAL_FACTS[Phaser.Math.Between(0, ENVIRONMENTAL_FACTS.length - 1)];
    this.time.delayedCall(600, function () {
      showFactModal(self, fact, function () {
        self.scene.start('QuizScene', { nextLevel: 'Level4Scene', currentLevel: 3 });
      });
    });
  }

  onLose(msg) {
    if (!this.levelActive) return;
    this.levelActive = false;
    if (this.timerEvent) this.timerEvent.remove();
    this.game.scoreManager.save && this.game.scoreManager.save();
    showGameOverModal(this, msg || 'Gagal membersihkan air. Coba lagi!', 'Level3Scene');
  }

  _shutdown() {
    this.levelActive = false;
    if (this.timerEvent) this.timerEvent.remove();
    this.clearHighlight();
  }
}
