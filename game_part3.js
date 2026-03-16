// ============================================================
// EcoMission Game — Part 3: Level4, Level5, Result, Profile,
//   LevelSelect, Stats Scenes + Game Initialization
// ============================================================

// ============================================================
// Level4Scene — Energi Terbarukan
// ============================================================
class Level4Scene extends Phaser.Scene {
  constructor() { super({ key: 'Level4Scene' }); }

  create() {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;

    this.bg = this.add.graphics();
    this.bg.fillStyle(0x0a1628, 1);
    this.bg.fillRect(0, 0, W, H);

    this.add.text(W / 2, 28, 'Energi Terbarukan', {
      fontFamily: 'Poppins', fontSize: Math.min(W * 0.06, 24) + 'px',
      fontStyle: '700', color: '#4CAF50'
    }).setOrigin(0.5);

    this.scenarios = (typeof ENERGY_SCENARIOS !== 'undefined' && ENERGY_SCENARIOS.length > 0)
      ? ENERGY_SCENARIOS.slice(0, 5)
      : Level4Scene.getDefaultScenarios();
    this.currentScenario = 0;
    this.renewableCount = 0;
    this.totalScore = 0;
    this.selectedOption = null;
    this.levelActive = true;
    this.phaseObjects = [];

    this.timeLeft = 60;
    this.timerText = this.add.text(W - 16, 28, '⏱ ' + this.timeLeft + 's', {
      fontFamily: 'Poppins', fontSize: '15px', fontStyle: '700', color: '#ffd54f'
    }).setOrigin(1, 0.5);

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
          self.onAllDone();
        }
      },
      repeat: 59
    });

    this.showScenario(0);
    this.events.once('shutdown', this._shutdown, this);
  }

  static getDefaultScenarios() {
    return [
      {
        name: 'Pembangkit Listrik Kota',
        description: 'Kota membutuhkan sumber energi baru untuk 50.000 rumah.',
        options: [
          { name: 'Panel Surya', emission: 5, cost: 60, efficiency: 75, isRenewable: true },
          { name: 'Batu Bara', emission: 90, cost: 30, efficiency: 85, isRenewable: false },
          { name: 'Turbin Angin', emission: 8, cost: 55, efficiency: 70, isRenewable: true },
          { name: 'Gas Alam', emission: 50, cost: 40, efficiency: 80, isRenewable: false }
        ]
      },
      {
        name: 'Transportasi Publik',
        description: 'Sistem transportasi kota perlu diperbarui.',
        options: [
          { name: 'Bus Listrik', emission: 10, cost: 70, efficiency: 72, isRenewable: true },
          { name: 'Bus Diesel', emission: 80, cost: 25, efficiency: 82, isRenewable: false },
          { name: 'Tram Tenaga Surya', emission: 5, cost: 80, efficiency: 68, isRenewable: true },
          { name: 'Bus Gas', emission: 55, cost: 35, efficiency: 78, isRenewable: false }
        ]
      },
      {
        name: 'Pabrik Manufaktur',
        description: 'Pabrik besar membutuhkan sumber energi untuk operasi.',
        options: [
          { name: 'Biomassa', emission: 15, cost: 50, efficiency: 65, isRenewable: true },
          { name: 'Minyak Bumi', emission: 85, cost: 35, efficiency: 88, isRenewable: false },
          { name: 'Geotermal', emission: 7, cost: 65, efficiency: 78, isRenewable: true },
          { name: 'Nuklir', emission: 12, cost: 90, efficiency: 92, isRenewable: false }
        ]
      },
      {
        name: 'Perumahan Baru',
        description: 'Kompleks perumahan baru butuh energi untuk 200 unit.',
        options: [
          { name: 'Atap Surya', emission: 3, cost: 55, efficiency: 70, isRenewable: true },
          { name: 'Generator Diesel', emission: 88, cost: 20, efficiency: 80, isRenewable: false },
          { name: 'Mikrohidro', emission: 6, cost: 60, efficiency: 74, isRenewable: true },
          { name: 'PLN Konvensional', emission: 65, cost: 30, efficiency: 85, isRenewable: false }
        ]
      },
      {
        name: 'Pusat Data',
        description: 'Server data center membutuhkan daya 24/7.',
        options: [
          { name: 'Hybrid Surya+Angin', emission: 8, cost: 75, efficiency: 72, isRenewable: true },
          { name: 'Batu Bara', emission: 92, cost: 28, efficiency: 90, isRenewable: false },
          { name: 'Hidrogen Hijau', emission: 4, cost: 85, efficiency: 68, isRenewable: true },
          { name: 'Gas Alam', emission: 48, cost: 38, efficiency: 82, isRenewable: false }
        ]
      }
    ];
  }

  clearPhase() {
    this.phaseObjects.forEach(function (o) { if (o && o.destroy) o.destroy(); });
    this.phaseObjects = [];
  }

  showScenario(idx) {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;
    this.clearPhase();
    this.selectedOption = null;

    if (idx >= this.scenarios.length) {
      this.onAllDone();
      return;
    }

    var scenario = this.scenarios[idx];

    var progress = this.add.text(W / 2, 56, 'Skenario ' + (idx + 1) + ' / ' + this.scenarios.length, {
      fontFamily: 'Poppins', fontSize: '12px', color: '#9E9E9E'
    }).setOrigin(0.5);
    this.phaseObjects.push(progress);

    var nameText = this.add.text(W / 2, 80, scenario.name, {
      fontFamily: 'Poppins', fontSize: Math.min(W * 0.05, 20) + 'px',
      fontStyle: '700', color: '#ffffff'
    }).setOrigin(0.5);
    this.phaseObjects.push(nameText);

    var descText = this.add.text(W / 2, 106, scenario.description, {
      fontFamily: 'Poppins', fontSize: '12px', color: '#bdbdbd',
      wordWrap: { width: W - 40 }, align: 'center'
    }).setOrigin(0.5, 0);
    this.phaseObjects.push(descText);

    var options = scenario.options || [];
    var cardCols = 2;
    var cardW = Math.min((W - 36) / cardCols - 6, 160);
    var cardH = 110;
    var gridStartX = (W - (cardW * cardCols + 10)) / 2 + cardW / 2;
    var gridStartY = 145;
    var gap = 10;
    this.optionCards = [];
    this.cardBgs = [];

    options.forEach(function (opt, oi) {
      var col = oi % cardCols;
      var row = Math.floor(oi / cardCols);
      var cx = gridStartX + col * (cardW + gap);
      var cy = gridStartY + row * (cardH + gap) + cardH / 2;

      var cont = self.add.container(cx, cy);
      var cardBg = self.add.graphics();
      cardBg.fillStyle(0x16213e, 1);
      cardBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
      cardBg.lineStyle(2, 0x3949AB, 0.5);
      cardBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);

      var optName = self.add.text(0, -cardH / 2 + 14, opt.name, {
        fontFamily: 'Poppins', fontSize: '12px', fontStyle: '700', color: '#ffffff',
        wordWrap: { width: cardW - 14 }, align: 'center'
      }).setOrigin(0.5, 0);

      var barStartY = -cardH / 2 + 40;
      var barW = cardW - 28;
      var barH = 8;

      // Emission bar (red=high, green=low; invert for visual)
      var emLabel = self.add.text(-barW / 2, barStartY, 'Emisi', {
        fontFamily: 'Poppins', fontSize: '8px', color: '#ef9a9a'
      });
      var emBar = self.add.graphics();
      emBar.fillStyle(0x333333, 1);
      emBar.fillRoundedRect(-barW / 2, barStartY + 12, barW, barH, 3);
      var emFillW = (opt.emission / 100) * barW;
      var emColor = opt.emission > 50 ? 0xf44336 : 0x4CAF50;
      emBar.fillStyle(emColor, 1);
      emBar.fillRoundedRect(-barW / 2, barStartY + 12, emFillW, barH, 3);

      // Cost bar (yellow)
      var costLabel = self.add.text(-barW / 2, barStartY + 26, 'Biaya', {
        fontFamily: 'Poppins', fontSize: '8px', color: '#fff59d'
      });
      var costBar = self.add.graphics();
      costBar.fillStyle(0x333333, 1);
      costBar.fillRoundedRect(-barW / 2, barStartY + 38, barW, barH, 3);
      var costFillW = (opt.cost / 100) * barW;
      costBar.fillStyle(0xffd54f, 1);
      costBar.fillRoundedRect(-barW / 2, barStartY + 38, costFillW, barH, 3);

      // Efficiency bar (green)
      var effLabel = self.add.text(-barW / 2, barStartY + 52, 'Efisiensi', {
        fontFamily: 'Poppins', fontSize: '8px', color: '#a5d6a7'
      });
      var effBar = self.add.graphics();
      effBar.fillStyle(0x333333, 1);
      effBar.fillRoundedRect(-barW / 2, barStartY + 64, barW, barH, 3);
      var effFillW = (opt.efficiency / 100) * barW;
      effBar.fillStyle(0x4CAF50, 1);
      effBar.fillRoundedRect(-barW / 2, barStartY + 64, effFillW, barH, 3);

      cont.add([cardBg, optName, emLabel, emBar, costLabel, costBar, effLabel, effBar]);
      cont.setSize(cardW, cardH);
      cont.setInteractive(new Phaser.Geom.Rectangle(-cardW / 2, -cardH / 2, cardW, cardH), Phaser.Geom.Rectangle.Contains);
      cont.setData('optionIndex', oi);

      cont.on('pointerdown', function () {
        if (!self.levelActive) return;
        self.selectedOption = oi;
        // Reset all borders
        self.cardBgs.forEach(function (bg, bi) {
          bg.clear();
          bg.fillStyle(0x16213e, 1);
          bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
          if (bi === oi) {
            bg.lineStyle(3, 0x4CAF50, 1);
          } else {
            bg.lineStyle(2, 0x3949AB, 0.5);
          }
          bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
        });
      });

      self.optionCards.push(cont);
      self.cardBgs.push(cardBg);
      self.phaseObjects.push(cont);
    });

    // Confirm button
    var btnY = gridStartY + 2 * (cardH + gap) + 30;
    var confirmBtn = createButton(this, W / 2, btnY, Math.min(W * 0.6, 220), 44, 'Pilih', 0x4CAF50, function () {
      if (self.selectedOption === null || !self.levelActive) return;
      self.onOptionSelected(scenario, self.selectedOption);
    });
    this.phaseObjects.push(confirmBtn);
  }

  onOptionSelected(scenario, optIdx) {
    var self = this;
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var option = scenario.options[optIdx];

    // Disable cards
    this.optionCards.forEach(function (c) { c.disableInteractive(); });

    // Calculate score
    if (option.isRenewable) {
      this.game.scoreManager.addScore(10);
      this.renewableCount++;
    }
    if (option.emission > 50) {
      this.game.scoreManager.deductScore(5);
    }
    this.game.scoreManager.updateUI();

    // Show comparison bar chart
    this.clearPhase();

    var chartTitle = this.add.text(W / 2, 70, 'Hasil: ' + option.name, {
      fontFamily: 'Poppins', fontSize: '18px', fontStyle: '700', color: '#ffffff'
    }).setOrigin(0.5);
    this.phaseObjects.push(chartTitle);

    var renewable = this.add.text(W / 2, 96, option.isRenewable ? '♻️ Energi Terbarukan' : '⚠️ Energi Tidak Terbarukan', {
      fontFamily: 'Poppins', fontSize: '13px',
      color: option.isRenewable ? '#4CAF50' : '#ff5252'
    }).setOrigin(0.5);
    this.phaseObjects.push(renewable);

    var bars = [
      { label: 'Emisi', value: option.emission, color: option.emission > 50 ? 0xf44336 : 0x4CAF50 },
      { label: 'Biaya', value: option.cost, color: 0xffd54f },
      { label: 'Efisiensi', value: option.efficiency, color: 0x4CAF50 }
    ];

    var barMaxW = Math.min(W * 0.7, 280);
    var barH = 24;
    var startY = 130;
    var barGap = 50;

    bars.forEach(function (bar, bi) {
      var by = startY + bi * barGap;
      var label = self.add.text(W * 0.12, by, bar.label, {
        fontFamily: 'Poppins', fontSize: '13px', fontStyle: '700', color: '#e0e0e0'
      });
      self.phaseObjects.push(label);

      var bgBar = self.add.graphics();
      bgBar.fillStyle(0x333333, 1);
      bgBar.fillRoundedRect(W * 0.12, by + 20, barMaxW, barH, 6);
      self.phaseObjects.push(bgBar);

      var fillBar = self.add.graphics();
      self.phaseObjects.push(fillBar);

      var valText = self.add.text(W * 0.12 + barMaxW + 10, by + 20 + barH / 2, bar.value + '%', {
        fontFamily: 'Poppins', fontSize: '12px', fontStyle: '700', color: '#ffffff'
      }).setOrigin(0, 0.5);
      valText.alpha = 0;
      self.phaseObjects.push(valText);

      // Animate bar growing
      var targetW = (bar.value / 100) * barMaxW;
      var animObj = { w: 0 };
      self.tweens.add({
        targets: animObj,
        w: targetW,
        duration: 800,
        delay: bi * 200,
        ease: 'Power2',
        onUpdate: function () {
          fillBar.clear();
          fillBar.fillStyle(bar.color, 1);
          fillBar.fillRoundedRect(W * 0.12, by + 20, animObj.w, barH, 6);
        },
        onComplete: function () {
          valText.alpha = 1;
        }
      });
    });

    // Continue after animation
    this.time.delayedCall(1800, function () {
      self.currentScenario++;
      self.showScenario(self.currentScenario);
    });
  }

  onAllDone() {
    var self = this;
    this.levelActive = false;
    if (this.timerEvent) this.timerEvent.remove();
    this.clearPhase();

    this.game.scoreManager.addXP(30);

    if (this.renewableCount >= 4 && this.game.scoreManager.addBadge) {
      this.game.scoreManager.addBadge('Ahli Energi Hijau');
    }

    this.game.scoreManager.updateUI();
    this.game.scoreManager.save && this.game.scoreManager.save();

    var fact = ENVIRONMENTAL_FACTS[Phaser.Math.Between(0, ENVIRONMENTAL_FACTS.length - 1)];
    showFactModal(this, fact, function () {
      self.scene.start('QuizScene', { nextLevel: 'Level5Scene', currentLevel: 4 });
    });
  }

  _shutdown() {
    this.levelActive = false;
    if (this.timerEvent) this.timerEvent.remove();
    this.clearPhase();
  }
}

// ============================================================
// Level5Scene — Tantangan Kota (Boss Level)
// ============================================================
class Level5Scene extends Phaser.Scene {
  constructor() { super({ key: 'Level5Scene' }); }

  create() {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;

    this.bg = this.add.graphics();
    this.bg.fillStyle(0x0a1628, 1);
    this.bg.fillRect(0, 0, W, H);

    this.titleText = this.add.text(W / 2, 24, 'Tantangan Kota', {
      fontFamily: 'Poppins', fontSize: Math.min(W * 0.06, 24) + 'px',
      fontStyle: '700', color: '#4CAF50'
    }).setOrigin(0.5);

    this.currentPhase = 0;
    this.phaseObjects = [];
    this.levelActive = true;
    this.phaseScore = 0;

    // Running eco score display
    this.scoreDisplay = this.add.text(16, 52, '', {
      fontFamily: 'Poppins', fontSize: '12px', fontStyle: '700', color: '#ffd54f'
    });
    this.updateScoreDisplay();

    this.startPhase1();
    this.events.once('shutdown', this._shutdown, this);
  }

  updateScoreDisplay() {
    var sm = this.game.scoreManager;
    if (sm) {
      var score = sm.ecoScore !== undefined ? sm.ecoScore : (sm.score || 0);
      this.scoreDisplay.setText('🌿 Eco: ' + score + '  ❤️ ' + (sm.lives || 0));
      sm.updateUI();
    }
  }

  clearPhase() {
    this.phaseObjects.forEach(function (o) { if (o && o.destroy) o.destroy(); });
    this.phaseObjects = [];
    if (this.phaseTimer) { this.phaseTimer.remove(); this.phaseTimer = null; }
  }

  startPhaseTimer(seconds, onExpire) {
    var self = this;
    var W = this.cameras.main.width;
    this.phaseTimeLeft = seconds;
    this.phaseTimerText = this.add.text(W - 16, 52, '⏱ ' + seconds + 's', {
      fontFamily: 'Poppins', fontSize: '14px', fontStyle: '700', color: '#ffd54f'
    }).setOrigin(1, 0);
    this.phaseObjects.push(this.phaseTimerText);

    this.phaseTimer = this.time.addEvent({
      delay: 1000,
      callback: function () {
        if (!self.levelActive) return;
        self.phaseTimeLeft--;
        if (self.phaseTimerText && self.phaseTimerText.active) {
          self.phaseTimerText.setText('⏱ ' + self.phaseTimeLeft + 's');
        }
        if (self.phaseTimeLeft <= 0) {
          if (onExpire) onExpire();
        }
      },
      repeat: seconds - 1
    });
  }

  // ---- Phase 1: Sampah (mini waste sort) ----
  startPhase1() {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;
    this.clearPhase();
    this.currentPhase = 1;

    var phaseLabel = this.add.text(W / 2, 48, '1/4 — Sampah Cepat', {
      fontFamily: 'Poppins', fontSize: '14px', fontStyle: '700', color: '#ffffff'
    }).setOrigin(0.5);
    this.phaseObjects.push(phaseLabel);

    // Take 4 random waste items
    var allItems = (typeof WASTE_ITEMS !== 'undefined') ? WASTE_ITEMS.slice() : [];
    if (allItems.length === 0) {
      allItems = [
        { name: 'Kulit Pisang', type: 'organik', icon: '🍌' },
        { name: 'Botol Plastik', type: 'anorganik', icon: '🧴' },
        { name: 'Baterai', type: 'b3', icon: '🔋' },
        { name: 'Kertas', type: 'anorganik', icon: '📄' }
      ];
    }
    Phaser.Utils.Array.Shuffle(allItems);
    var items = allItems.slice(0, 4);
    this.phase1Remaining = items.length;
    this.phase1Correct = 0;

    // Bins
    var binTypes = [
      { type: 'organik', label: 'Organik', color: 0x4CAF50 },
      { type: 'anorganik', label: 'Anorganik', color: 0x2196F3 },
      { type: 'b3', label: 'B3', color: 0xf44336 }
    ];
    var binW = Math.min((W - 30) / 3 - 6, 90);
    var binH = 55;
    var binY = H - binH / 2 - 20;
    var binStartX = (W - (binW * 3 + 12)) / 2 + binW / 2;
    this.p1Bins = [];

    binTypes.forEach(function (bt, i) {
      var bx = binStartX + i * (binW + 6);
      var g = self.add.graphics();
      g.fillStyle(bt.color, 0.85);
      g.fillRoundedRect(bx - binW / 2, binY - binH / 2, binW, binH, 8);
      var label = self.add.text(bx, binY, bt.label, {
        fontFamily: 'Poppins', fontSize: '11px', fontStyle: '700', color: '#ffffff'
      }).setOrigin(0.5);
      self.p1Bins.push({ type: bt.type, x: bx, y: binY, w: binW, h: binH });
      self.phaseObjects.push(g);
      self.phaseObjects.push(label);
    });

    // Waste item cards
    var itemSize = Math.min((W - 40) / 4 - 6, 56);
    var gridStartX = (W - 4 * (itemSize + 6)) / 2 + itemSize / 2;
    var gridStartY = 90;
    var typeColors = { organik: 0x66BB6A, anorganik: 0x42A5F5, b3: 0xEF5350 };

    items.forEach(function (item, idx) {
      var ix = gridStartX + idx * (itemSize + 6);
      var iy = gridStartY + itemSize / 2;

      var cont = self.add.container(ix, iy);
      var g = self.add.graphics();
      g.fillStyle(typeColors[item.type] || 0x888888, 0.8);
      g.fillRoundedRect(-itemSize / 2, -itemSize / 2, itemSize, itemSize, 8);
      var emoji = self.add.text(0, -4, item.icon || '♻️', {
        fontSize: Math.round(itemSize * 0.38) + 'px'
      }).setOrigin(0.5);
      var name = self.add.text(0, itemSize / 2 - 10, item.name, {
        fontFamily: 'Poppins', fontSize: '8px', color: '#ffffff',
        wordWrap: { width: itemSize - 4 }, align: 'center'
      }).setOrigin(0.5);
      cont.add([g, emoji, name]);
      cont.setSize(itemSize, itemSize);
      cont.setInteractive(new Phaser.Geom.Rectangle(-itemSize / 2, -itemSize / 2, itemSize, itemSize), Phaser.Geom.Rectangle.Contains);
      self.input.setDraggable(cont);
      cont.setData('type', item.type);
      cont.setData('startX', ix);
      cont.setData('startY', iy);
      self.phaseObjects.push(cont);
    });

    this.input.on('drag', this._p1Drag, this);
    this.input.on('dragend', this._p1DragEnd, this);

    this.startPhaseTimer(30, function () {
      self.endPhase1();
    });
  }

  _p1Drag(pointer, obj, dragX, dragY) {
    if (!this.levelActive || this.currentPhase !== 1) return;
    obj.x = dragX;
    obj.y = dragY;
    obj.setDepth(50);
  }

  _p1DragEnd(pointer, obj) {
    if (!this.levelActive || this.currentPhase !== 1) return;
    obj.setDepth(0);
    var self = this;
    var placed = false;
    for (var b = 0; b < this.p1Bins.length; b++) {
      var bin = this.p1Bins[b];
      if (obj.x >= bin.x - bin.w / 2 && obj.x <= bin.x + bin.w / 2 &&
          obj.y >= bin.y - bin.h / 2 && obj.y <= bin.y + bin.h / 2) {
        placed = true;
        if (obj.getData('type') === bin.type) {
          createParticleBurst(this, obj.x, obj.y, 0x4CAF50);
          this.game.scoreManager.addScore(5);
          this.game.scoreManager.updateUI();
          this.phase1Correct++;
          this.phase1Remaining--;
          obj.destroy();
          var idx = this.phaseObjects.indexOf(obj);
          if (idx !== -1) this.phaseObjects.splice(idx, 1);
          this.updateScoreDisplay();
          if (this.phase1Remaining <= 0) {
            this.endPhase1();
          }
        } else {
          this.game.scoreManager.deductScore(3);
          this.game.scoreManager.updateUI();
          this.updateScoreDisplay();
          obj.x = obj.getData('startX');
          obj.y = obj.getData('startY');
          this.tweens.add({
            targets: obj, x: obj.x + 6, duration: 40, yoyo: true, repeat: 3
          });
        }
        break;
      }
    }
    if (!placed) {
      this.tweens.add({
        targets: obj,
        x: obj.getData('startX'), y: obj.getData('startY'),
        duration: 200, ease: 'Back.easeOut'
      });
    }
  }

  endPhase1() {
    if (this.currentPhase !== 1) return;
    this.input.removeListener('drag', this._p1Drag, this);
    this.input.removeListener('dragend', this._p1DragEnd, this);
    var self = this;
    this.time.delayedCall(400, function () {
      self.startPhase2();
    });
  }

  // ---- Phase 2: Polusi (mini policy pick) ----
  startPhase2() {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;
    this.clearPhase();
    this.currentPhase = 2;

    var phaseLabel = this.add.text(W / 2, 48, '2/4 — Polusi Udara', {
      fontFamily: 'Poppins', fontSize: '14px', fontStyle: '700', color: '#ffffff'
    }).setOrigin(0.5);
    this.phaseObjects.push(phaseLabel);

    var instruction = this.add.text(W / 2, 70, 'Pilih 2 kebijakan terbaik', {
      fontFamily: 'Poppins', fontSize: '11px', color: '#bdbdbd'
    }).setOrigin(0.5);
    this.phaseObjects.push(instruction);

    var allPolicies = (typeof POLICY_OPTIONS !== 'undefined') ? POLICY_OPTIONS.slice() : [];
    if (allPolicies.length === 0) {
      allPolicies = [
        { name: 'Kendaraan Listrik', description: 'Subsidi kendaraan listrik', eco_impact: 8 },
        { name: 'Pabrik Bersih', description: 'Regulasi emisi pabrik', eco_impact: 7 },
        { name: 'Tanam Pohon', description: 'Program penghijauan kota', eco_impact: 6 },
        { name: 'Bahan Bakar Murah', description: 'Subsidi BBM fosil', eco_impact: -5 }
      ];
    }
    Phaser.Utils.Array.Shuffle(allPolicies);
    var policies = allPolicies.slice(0, 4);
    this.p2Selected = [];
    this.p2CardBgs = [];

    var cardW = Math.min((W - 36) / 2 - 4, 155);
    var cardH = 70;
    var gridStartX = (W - (cardW * 2 + 8)) / 2 + cardW / 2;
    var gridStartY = 92;
    var gap = 8;

    policies.forEach(function (policy, idx) {
      var col = idx % 2;
      var row = Math.floor(idx / 2);
      var cx = gridStartX + col * (cardW + gap);
      var cy = gridStartY + row * (cardH + gap) + cardH / 2;

      var cont = self.add.container(cx, cy);
      var cardBg = self.add.graphics();
      cardBg.fillStyle(0x16213e, 1);
      cardBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 8);
      cardBg.lineStyle(2, 0x3949AB, 0.5);
      cardBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 8);

      var nameT = self.add.text(0, -12, policy.name, {
        fontFamily: 'Poppins', fontSize: '11px', fontStyle: '700', color: '#ffffff',
        wordWrap: { width: cardW - 12 }, align: 'center'
      }).setOrigin(0.5);
      var descT = self.add.text(0, 10, policy.description || '', {
        fontFamily: 'Poppins', fontSize: '8px', color: '#bdbdbd',
        wordWrap: { width: cardW - 12 }, align: 'center'
      }).setOrigin(0.5);
      cont.add([cardBg, nameT, descT]);
      cont.setSize(cardW, cardH);
      cont.setInteractive(new Phaser.Geom.Rectangle(-cardW / 2, -cardH / 2, cardW, cardH), Phaser.Geom.Rectangle.Contains);
      cont.setData('policy', policy);
      cont.setData('selected', false);
      cont.setData('cardIdx', idx);

      cont.on('pointerdown', function () {
        if (!self.levelActive || self.currentPhase !== 2) return;
        if (cont.getData('selected')) {
          cont.setData('selected', false);
          var si = self.p2Selected.indexOf(policy);
          if (si !== -1) self.p2Selected.splice(si, 1);
          cardBg.clear();
          cardBg.fillStyle(0x16213e, 1);
          cardBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 8);
          cardBg.lineStyle(2, 0x3949AB, 0.5);
          cardBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 8);
        } else {
          if (self.p2Selected.length >= 2) return;
          cont.setData('selected', true);
          self.p2Selected.push(policy);
          cardBg.clear();
          cardBg.fillStyle(0x16213e, 1);
          cardBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 8);
          cardBg.lineStyle(3, 0x4CAF50, 1);
          cardBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 8);
        }
      });

      self.p2CardBgs.push(cardBg);
      self.phaseObjects.push(cont);
    });

    var confirmBtn = createButton(this, W / 2, gridStartY + 2 * (cardH + gap) + 30, Math.min(W * 0.5, 180), 40, 'Terapkan', 0x4CAF50, function () {
      if (self.p2Selected.length !== 2 || self.currentPhase !== 2) return;
      var totalImpact = 0;
      self.p2Selected.forEach(function (p) { totalImpact += (p.eco_impact || 0); });
      if (totalImpact > 0) {
        self.game.scoreManager.addScore(totalImpact * 3);
      } else {
        self.game.scoreManager.deductScore(Math.abs(totalImpact) * 2);
      }
      self.game.scoreManager.addXP(10);
      self.game.scoreManager.updateUI();
      self.updateScoreDisplay();
      self.endPhase2();
    });
    this.phaseObjects.push(confirmBtn);

    this.startPhaseTimer(30, function () {
      // Auto-submit whatever is selected
      var totalImpact = 0;
      self.p2Selected.forEach(function (p) { totalImpact += (p.eco_impact || 0); });
      if (totalImpact > 0) {
        self.game.scoreManager.addScore(totalImpact * 2);
      }
      self.game.scoreManager.updateUI();
      self.updateScoreDisplay();
      self.endPhase2();
    });
  }

  endPhase2() {
    if (this.currentPhase !== 2) return;
    var self = this;
    this.time.delayedCall(400, function () {
      self.startPhase3();
    });
  }

  // ---- Phase 3: Air (mini 3x3 match puzzle) ----
  startPhase3() {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;
    this.clearPhase();
    this.currentPhase = 3;

    var phaseLabel = this.add.text(W / 2, 48, '3/4 — Bersihkan Air', {
      fontFamily: 'Poppins', fontSize: '14px', fontStyle: '700', color: '#ffffff'
    }).setOrigin(0.5);
    this.phaseObjects.push(phaseLabel);

    var ROWS = 3, COLS = 3;
    var CLEAN = 0, POLLUTED = 1;
    this.p3Grid = [];
    this.p3Tiles = [];
    this.p3Selected = null;
    this.p3Processing = false;
    this.p3Moves = 8;
    this.p3Rows = ROWS;
    this.p3Cols = COLS;
    this.p3Clean = CLEAN;
    this.p3Polluted = POLLUTED;

    for (var r = 0; r < ROWS; r++) {
      this.p3Grid[r] = [];
      for (var c = 0; c < COLS; c++) {
        this.p3Grid[r][c] = Math.random() < 0.55 ? POLLUTED : CLEAN;
      }
    }
    // Remove initial 3-in-a-row
    this._p3RemoveInitialMatches();

    var tileSize = Math.min((W - 60) / COLS, 60);
    var tileGap = 6;
    var gridW = COLS * tileSize + (COLS - 1) * tileGap;
    this.p3TileSize = tileSize;
    this.p3TileGap = tileGap;
    this.p3OffsetX = (W - gridW) / 2;
    this.p3OffsetY = 80;

    this.p3MovesText = this.add.text(16, 72, '🔄 ' + this.p3Moves, {
      fontFamily: 'Poppins', fontSize: '12px', fontStyle: '700', color: '#e0e0e0'
    });
    this.phaseObjects.push(this.p3MovesText);

    this._p3DrawGrid();

    this.startPhaseTimer(30, function () {
      self.endPhase3();
    });
  }

  _p3RemoveInitialMatches() {
    var changed = true;
    while (changed) {
      changed = false;
      for (var r = 0; r < this.p3Rows; r++) {
        for (var c = 0; c < this.p3Cols; c++) {
          if (c <= this.p3Cols - 3 &&
              this.p3Grid[r][c] === this.p3Grid[r][c + 1] &&
              this.p3Grid[r][c + 1] === this.p3Grid[r][c + 2]) {
            this.p3Grid[r][c] = this.p3Grid[r][c] === this.p3Clean ? this.p3Polluted : this.p3Clean;
            changed = true;
          }
          if (r <= this.p3Rows - 3 &&
              this.p3Grid[r][c] === this.p3Grid[r + 1][c] &&
              this.p3Grid[r + 1][c] === this.p3Grid[r + 2][c]) {
            this.p3Grid[r][c] = this.p3Grid[r][c] === this.p3Clean ? this.p3Polluted : this.p3Clean;
            changed = true;
          }
        }
      }
    }
  }

  _p3TilePos(r, c) {
    return {
      x: this.p3OffsetX + c * (this.p3TileSize + this.p3TileGap) + this.p3TileSize / 2,
      y: this.p3OffsetY + r * (this.p3TileSize + this.p3TileGap) + this.p3TileSize / 2
    };
  }

  _p3DrawGrid() {
    var self = this;
    // Remove old tiles from phaseObjects
    if (this.p3Tiles.length) {
      this.p3Tiles.forEach(function (row) {
        row.forEach(function (t) {
          if (t) {
            t.destroy();
            var idx = self.phaseObjects.indexOf(t);
            if (idx !== -1) self.phaseObjects.splice(idx, 1);
          }
        });
      });
    }
    this.p3Tiles = [];

    for (var r = 0; r < this.p3Rows; r++) {
      this.p3Tiles[r] = [];
      for (var c = 0; c < this.p3Cols; c++) {
        var pos = this._p3TilePos(r, c);
        var cont = this.add.container(pos.x, pos.y);
        var g = this.add.graphics();
        var color = this.p3Grid[r][c] === this.p3Clean ? 0x2196F3 : 0x795548;
        g.fillStyle(color, 1);
        g.fillRoundedRect(-this.p3TileSize / 2, -this.p3TileSize / 2, this.p3TileSize, this.p3TileSize, 6);
        var emoji = this.add.text(0, 0,
          this.p3Grid[r][c] === this.p3Clean ? '💧' : '🟫', {
            fontSize: Math.round(this.p3TileSize * 0.4) + 'px'
          }).setOrigin(0.5);
        cont.add([g, emoji]);
        cont.setSize(this.p3TileSize, this.p3TileSize);
        cont.setInteractive(new Phaser.Geom.Rectangle(-this.p3TileSize / 2, -this.p3TileSize / 2, this.p3TileSize, this.p3TileSize), Phaser.Geom.Rectangle.Contains);
        cont.setData('row', r);
        cont.setData('col', c);
        cont.on('pointerdown', function () {
          self._p3HandleTap(this.getData('row'), this.getData('col'));
        });
        this.p3Tiles[r][c] = cont;
        this.phaseObjects.push(cont);
      }
    }
  }

  _p3HandleTap(r, c) {
    if (!this.levelActive || this.currentPhase !== 3 || this.p3Processing) return;
    if (this.p3Selected === null) {
      this.p3Selected = { r: r, c: c };
    } else if (this.p3Selected.r === r && this.p3Selected.c === c) {
      this.p3Selected = null;
    } else if ((Math.abs(this.p3Selected.r - r) + Math.abs(this.p3Selected.c - c)) === 1) {
      this._p3DoSwap(this.p3Selected.r, this.p3Selected.c, r, c);
      this.p3Selected = null;
    } else {
      this.p3Selected = { r: r, c: c };
    }
  }

  _p3DoSwap(r1, c1, r2, c2) {
    var self = this;
    this.p3Processing = true;
    this.p3Moves--;
    this.p3MovesText.setText('🔄 ' + this.p3Moves);

    var tmp = this.p3Grid[r1][c1];
    this.p3Grid[r1][c1] = this.p3Grid[r2][c2];
    this.p3Grid[r2][c2] = tmp;

    var matches = this._p3FindMatches();
    if (matches.size > 0) {
      this._p3ProcessMatches(matches);
    } else {
      // Swap back
      tmp = this.p3Grid[r1][c1];
      this.p3Grid[r1][c1] = this.p3Grid[r2][c2];
      this.p3Grid[r2][c2] = tmp;
      this.p3Moves++;
      this.p3MovesText.setText('🔄 ' + this.p3Moves);
      this.p3Processing = false;
    }
  }

  _p3FindMatches() {
    var matches = new Set();
    for (var r = 0; r < this.p3Rows; r++) {
      for (var c = 0; c <= this.p3Cols - 3; c++) {
        if (this.p3Grid[r][c] === this.p3Grid[r][c + 1] && this.p3Grid[r][c + 1] === this.p3Grid[r][c + 2]) {
          matches.add(r + ',' + c);
          matches.add(r + ',' + (c + 1));
          matches.add(r + ',' + (c + 2));
        }
      }
    }
    for (var c2 = 0; c2 < this.p3Cols; c2++) {
      for (var r2 = 0; r2 <= this.p3Rows - 3; r2++) {
        if (this.p3Grid[r2][c2] === this.p3Grid[r2 + 1][c2] && this.p3Grid[r2 + 1][c2] === this.p3Grid[r2 + 2][c2]) {
          matches.add(r2 + ',' + c2);
          matches.add((r2 + 1) + ',' + c2);
          matches.add((r2 + 2) + ',' + c2);
        }
      }
    }
    return matches;
  }

  _p3ProcessMatches(matches) {
    var self = this;
    var matchArr = [];
    matches.forEach(function (key) {
      var parts = key.split(',');
      matchArr.push({ r: parseInt(parts[0]), c: parseInt(parts[1]) });
    });

    this.game.scoreManager.addScore(matchArr.length * 5);
    this.game.scoreManager.addXP(matchArr.length);
    this.game.scoreManager.updateUI();
    this.updateScoreDisplay();

    matchArr.forEach(function (m) {
      self.p3Grid[m.r][m.c] = -1;
    });

    // Cascade: fill empties with clean
    for (var c = 0; c < this.p3Cols; c++) {
      var writeRow = this.p3Rows - 1;
      for (var r = this.p3Rows - 1; r >= 0; r--) {
        if (this.p3Grid[r][c] !== -1) {
          if (writeRow !== r) {
            this.p3Grid[writeRow][c] = this.p3Grid[r][c];
            this.p3Grid[r][c] = -1;
          }
          writeRow--;
        }
      }
      for (var rr = writeRow; rr >= 0; rr--) {
        this.p3Grid[rr][c] = this.p3Clean;
      }
    }

    this.time.delayedCall(200, function () {
      self._p3DrawGrid();
      var newMatches = self._p3FindMatches();
      if (newMatches.size > 0) {
        self.time.delayedCall(200, function () {
          self._p3ProcessMatches(newMatches);
        });
      } else {
        self.p3Processing = false;
        var WATER_CLEAN_WIN_THRESHOLD = 0.78;
        // Check if mostly clean
        var clean = 0;
        for (var r = 0; r < self.p3Rows; r++) {
          for (var c = 0; c < self.p3Cols; c++) {
            if (self.p3Grid[r][c] === self.p3Clean) clean++;
          }
        }
        if (clean >= Math.ceil(self.p3Rows * self.p3Cols * WATER_CLEAN_WIN_THRESHOLD)) {
          self.endPhase3();
        } else if (self.p3Moves <= 0) {
          self.endPhase3();
        }
      }
    });
  }

  endPhase3() {
    if (this.currentPhase !== 3) return;
    var self = this;
    this.time.delayedCall(400, function () {
      self.startPhase4();
    });
  }

  // ---- Phase 4: Energi (mini energy pick) ----
  startPhase4() {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;
    this.clearPhase();
    this.currentPhase = 4;

    var phaseLabel = this.add.text(W / 2, 48, '4/4 — Energi Cepat', {
      fontFamily: 'Poppins', fontSize: '14px', fontStyle: '700', color: '#ffffff'
    }).setOrigin(0.5);
    this.phaseObjects.push(phaseLabel);

    var allScenarios = (typeof ENERGY_SCENARIOS !== 'undefined' && ENERGY_SCENARIOS.length > 0)
      ? ENERGY_SCENARIOS.slice()
      : Level4Scene.getDefaultScenarios();
    Phaser.Utils.Array.Shuffle(allScenarios);
    var scenarios = allScenarios.slice(0, 2);
    this.p4Scenarios = scenarios;
    this.p4Current = 0;

    this._p4ShowScenario(0);

    this.startPhaseTimer(30, function () {
      self.endPhase4();
    });
  }

  _p4ShowScenario(idx) {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;

    // Remove previous scenario cards (not phase header or timer)
    if (this.p4ScenarioObjs) {
      this.p4ScenarioObjs.forEach(function (o) {
        if (o && o.destroy) o.destroy();
        var pi = self.phaseObjects.indexOf(o);
        if (pi !== -1) self.phaseObjects.splice(pi, 1);
      });
    }
    this.p4ScenarioObjs = [];

    if (idx >= this.p4Scenarios.length) {
      this.endPhase4();
      return;
    }

    var scenario = this.p4Scenarios[idx];
    var nameT = this.add.text(W / 2, 74, scenario.name, {
      fontFamily: 'Poppins', fontSize: '14px', fontStyle: '700', color: '#ffffff'
    }).setOrigin(0.5);
    this.p4ScenarioObjs.push(nameT);
    this.phaseObjects.push(nameT);

    var options = scenario.options || [];
    var cardW = Math.min((W - 30) / 2 - 4, 150);
    var cardH = 50;
    var gridStartX = (W - (cardW * 2 + 8)) / 2 + cardW / 2;
    var startY = 100;
    var gap = 8;

    options.forEach(function (opt, oi) {
      var col = oi % 2;
      var row = Math.floor(oi / 2);
      var cx = gridStartX + col * (cardW + gap);
      var cy = startY + row * (cardH + gap) + cardH / 2;

      var cont = self.add.container(cx, cy);
      var bg = self.add.graphics();
      bg.fillStyle(0x16213e, 1);
      bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 8);
      bg.lineStyle(2, 0x3949AB, 0.5);
      bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 8);

      var renewIcon = opt.isRenewable ? '♻️ ' : '⚡ ';
      var label = self.add.text(0, 0, renewIcon + opt.name, {
        fontFamily: 'Poppins', fontSize: '10px', fontStyle: '700', color: '#ffffff',
        wordWrap: { width: cardW - 10 }, align: 'center'
      }).setOrigin(0.5);
      cont.add([bg, label]);
      cont.setSize(cardW, cardH);
      cont.setInteractive(new Phaser.Geom.Rectangle(-cardW / 2, -cardH / 2, cardW, cardH), Phaser.Geom.Rectangle.Contains);

      cont.on('pointerdown', function () {
        if (!self.levelActive || self.currentPhase !== 4) return;
        if (opt.isRenewable) {
          self.game.scoreManager.addScore(8);
          createParticleBurst(self, cx, cy, 0x4CAF50);
        } else {
          self.game.scoreManager.deductScore(3);
        }
        self.game.scoreManager.updateUI();
        self.updateScoreDisplay();
        self.p4Current++;
        self.time.delayedCall(400, function () {
          self._p4ShowScenario(self.p4Current);
        });
      });

      self.p4ScenarioObjs.push(cont);
      self.phaseObjects.push(cont);
    });
  }

  endPhase4() {
    if (this.currentPhase !== 4) return;
    this.currentPhase = 5;
    var self = this;
    this.clearPhase();
    this.game.scoreManager.addXP(20);
    this.game.scoreManager.updateUI();
    this.game.scoreManager.save && this.game.scoreManager.save();
    this.time.delayedCall(300, function () {
      self.playCityTransformation();
    });
  }

  // ---- City Transformation Animation ----
  playCityTransformation() {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;

    var resultLabel = this.add.text(W / 2, 48, 'Kota Berubah!', {
      fontFamily: 'Poppins', fontSize: '18px', fontStyle: '700', color: '#ffffff'
    }).setOrigin(0.5);
    this.phaseObjects.push(resultLabel);

    // Sky background (starts grey, tweens to blue)
    var skyObj = { color: 0.0 };
    var sky = this.add.graphics();
    sky.fillStyle(0x666666, 1);
    sky.fillRect(0, 65, W, H * 0.55);
    this.phaseObjects.push(sky);

    // Ground
    var ground = this.add.graphics();
    ground.fillStyle(0x333333, 1);
    ground.fillRect(0, 65 + H * 0.55, W, H * 0.45 - 65);
    this.phaseObjects.push(ground);

    // Buildings (start grey)
    var buildings = [];
    var buildingDefs = [
      { x: 0.05, w: 0.14, h: 0.25 },
      { x: 0.22, w: 0.15, h: 0.35 },
      { x: 0.40, w: 0.12, h: 0.20 },
      { x: 0.55, w: 0.17, h: 0.30 },
      { x: 0.75, w: 0.13, h: 0.22 }
    ];
    var baseY = 65 + H * 0.55;

    buildingDefs.forEach(function (bd) {
      var bx = bd.x * W;
      var bw = bd.w * W;
      var bh = bd.h * H;
      var g = self.add.graphics();
      g.fillStyle(0x666666, 1);
      g.fillRect(bx, baseY - bh, bw, bh);
      buildings.push({ gfx: g, x: bx, y: baseY - bh, w: bw, h: bh });
      self.phaseObjects.push(g);
    });

    // Animate sky from grey to blue
    this.tweens.add({
      targets: skyObj, color: 1, duration: 2000, ease: 'Power2',
      onUpdate: function () {
        sky.clear();
        var r = Math.round(0x66 + (0x64 - 0x66) * skyObj.color);
        var g = Math.round(0x66 + (0xB5 - 0x66) * skyObj.color);
        var b = Math.round(0x66 + (0xF6 - 0x66) * skyObj.color);
        var col = (r << 16) | (g << 8) | b;
        sky.fillStyle(col, 1);
        sky.fillRect(0, 65, W, H * 0.55);
      }
    });

    // Animate buildings from grey to green
    var buildColorObj = { t: 0 };
    this.tweens.add({
      targets: buildColorObj, t: 1, duration: 2000, delay: 500, ease: 'Power2',
      onUpdate: function () {
        buildings.forEach(function (bd) {
          bd.gfx.clear();
          var r = Math.round(0x66 + (0x4C - 0x66) * buildColorObj.t);
          var g = Math.round(0x66 + (0xAF - 0x66) * buildColorObj.t);
          var b = Math.round(0x66 + (0x50 - 0x66) * buildColorObj.t);
          var col = (r << 16) | (g << 8) | b;
          bd.gfx.fillStyle(col, 1);
          bd.gfx.fillRect(bd.x, bd.y, bd.w, bd.h);
        });
      }
    });

    // Animate ground to green
    this.tweens.add({
      targets: ground, alpha: 1, duration: 2000, delay: 500,
      onStart: function () {
        ground.clear();
        ground.fillStyle(0x2E7D32, 1);
        ground.fillRect(0, baseY, W, H - baseY);
        ground.alpha = 0;
      },
      onComplete: function () {}
    });

    // Trees appear with scale-up
    this.time.delayedCall(1500, function () {
      var treePositions = [0.1, 0.3, 0.5, 0.7, 0.9];
      treePositions.forEach(function (pct, ti) {
        var tx = pct * W;
        var ty = baseY + 10;
        var tree = self.add.text(tx, ty, '🌳', { fontSize: '28px' }).setOrigin(0.5);
        tree.setScale(0);
        self.phaseObjects.push(tree);
        self.tweens.add({
          targets: tree, scaleX: 1, scaleY: 1,
          duration: 400, delay: ti * 100, ease: 'Back.easeOut'
        });
      });
    });

    // Confetti burst
    this.time.delayedCall(2500, function () {
      var colors = [0x4CAF50, 0x2196F3, 0xffd54f, 0xff5252, 0x9C27B0];
      for (var ci = 0; ci < 5; ci++) {
        createParticleBurst(self, Phaser.Math.Between(W * 0.2, W * 0.8), Phaser.Math.Between(H * 0.2, H * 0.5), colors[ci]);
      }
    });

    // Transition to ResultScene
    this.time.delayedCall(4000, function () {
      self.scene.start('ResultScene');
    });
  }

  _shutdown() {
    this.levelActive = false;
    this.clearPhase();
    this.input.removeAllListeners('drag');
    this.input.removeAllListeners('dragend');
  }
}

// ============================================================
// ResultScene — Final Results
// ============================================================
class ResultScene extends Phaser.Scene {
  constructor() { super({ key: 'ResultScene' }); }

  create() {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;

    var bg = this.add.graphics();
    bg.fillStyle(0x0a1628, 1);
    bg.fillRect(0, 0, W, H);

    this.add.text(W / 2, 28, 'Hasil Akhir', {
      fontFamily: 'Poppins', fontSize: Math.min(W * 0.07, 28) + 'px',
      fontStyle: '700', color: '#4CAF50'
    }).setOrigin(0.5);

    var sm = this.game.scoreManager;
    var finalScore = sm.ecoScore !== undefined ? sm.ecoScore : (sm.score || 0);
    var category = (sm.getCategory) ? sm.getCategory() : this._calcCategory(finalScore);
    var badges = sm.badges || [];
    var xp = sm.xp || 0;
    var level = sm.playerLevel || (sm.level || 1);

    // Animated score count-up
    var scoreLabel = this.add.text(W / 2, 60, 'Eco Score', {
      fontFamily: 'Poppins', fontSize: '14px', color: '#bdbdbd'
    }).setOrigin(0.5);

    var scoreNum = this.add.text(W / 2, 100, '0', {
      fontFamily: 'Poppins', fontSize: Math.min(W * 0.12, 48) + 'px',
      fontStyle: '700', color: '#4CAF50'
    }).setOrigin(0.5);

    var countObj = { val: 0 };
    this.tweens.add({
      targets: countObj, val: finalScore, duration: 1500, ease: 'Power2',
      onUpdate: function () {
        scoreNum.setText(Math.round(countObj.val).toString());
      }
    });

    // Category label
    var catColors = {
      'Pemula Hijau': '#9E9E9E',
      'Pejuang Lingkungan': '#2196F3',
      'Pahlawan Ekologi': '#4CAF50',
      'Legenda Bumi': '#ffd54f'
    };
    var catColor = catColors[category] || '#ffffff';

    this.add.text(W / 2, 142, category, {
      fontFamily: 'Poppins', fontSize: '18px', fontStyle: '700', color: catColor
    }).setOrigin(0.5);

    // XP and Level
    this.add.text(W / 2, 172, '⭐ XP: ' + xp + '  |  Level: ' + level, {
      fontFamily: 'Poppins', fontSize: '14px', color: '#e0e0e0'
    }).setOrigin(0.5);

    // Approximate time played
    var startTime = sm.startTime || 0;
    var elapsed = startTime > 0 ? Math.round((Date.now() - startTime) / 1000) : 0;
    var minutes = Math.floor(elapsed / 60);
    var seconds = elapsed % 60;
    var timeStr = elapsed > 0 ? (minutes + 'm ' + seconds + 's') : '~5m';
    this.add.text(W / 2, 196, '⏱ Waktu: ' + timeStr, {
      fontFamily: 'Poppins', fontSize: '13px', color: '#9E9E9E'
    }).setOrigin(0.5);

    // Badges earned
    var badgeY = 226;
    if (badges.length > 0) {
      this.add.text(W / 2, badgeY, '🏆 Lencana:', {
        fontFamily: 'Poppins', fontSize: '14px', fontStyle: '700', color: '#ffd54f'
      }).setOrigin(0.5);
      badgeY += 22;

      var badgeIcons = {
        'Pahlawan Sampah': '♻️',
        'Ahli Energi Hijau': '⚡',
        'Penjaga Air': '💧',
        'Ahli Kebijakan': '📋',
        'Penyelamat Kota': '🏙️'
      };

      badges.forEach(function (b, bi) {
        var bName = (typeof b === 'string') ? b : (b.name || '');
        var icon = badgeIcons[bName] || '🏅';
        self.add.text(W / 2, badgeY + bi * 20, icon + ' ' + bName, {
          fontFamily: 'Poppins', fontSize: '12px', color: '#e0e0e0'
        }).setOrigin(0.5);
      });
      badgeY += badges.length * 20 + 10;
    } else {
      this.add.text(W / 2, badgeY, 'Belum ada lencana', {
        fontFamily: 'Poppins', fontSize: '12px', color: '#9E9E9E'
      }).setOrigin(0.5);
      badgeY += 24;
    }

    // Save to Leaderboard button
    var leaderY = Math.max(badgeY + 16, H * 0.58);
    this.add.text(W / 2, leaderY - 10, 'Pilih Nama:', {
      fontFamily: 'Poppins', fontSize: '13px', color: '#bdbdbd'
    }).setOrigin(0.5);

    var nameChoices = ['Pemain', 'EcoHero', 'GreenStar', 'Bumi'];
    this.selectedName = nameChoices[0];
    this.nameButtons = [];
    var nbW = Math.min((W - 20) / nameChoices.length - 4, 70);

    nameChoices.forEach(function (nm, ni) {
      var nx = (W - (nbW * nameChoices.length + (nameChoices.length - 1) * 4)) / 2 + ni * (nbW + 4) + nbW / 2;
      var ny = leaderY + 14;
      var cont = self.add.container(nx, ny);
      var nbg = self.add.graphics();
      nbg.fillStyle(ni === 0 ? 0x4CAF50 : 0x16213e, 1);
      nbg.fillRoundedRect(-nbW / 2, -16, nbW, 32, 8);
      var label = self.add.text(0, 0, nm, {
        fontFamily: 'Poppins', fontSize: '11px', fontStyle: '700', color: '#ffffff'
      }).setOrigin(0.5);
      cont.add([nbg, label]);
      cont.setSize(nbW, 32);
      cont.setInteractive(new Phaser.Geom.Rectangle(-nbW / 2, -16, nbW, 32), Phaser.Geom.Rectangle.Contains);
      cont.setData('name', nm);
      cont.setData('bg', nbg);

      cont.on('pointerdown', function () {
        self.selectedName = nm;
        self.nameButtons.forEach(function (btn, bi) {
          var bg = btn.getData('bg');
          bg.clear();
          bg.fillStyle(bi === ni ? 0x4CAF50 : 0x16213e, 1);
          bg.fillRoundedRect(-nbW / 2, -16, nbW, 32, 8);
        });
      });

      self.nameButtons.push(cont);
    });

    var saveY = leaderY + 54;
    createButton(this, W / 2, saveY, Math.min(W * 0.6, 220), 40, 'Simpan ke Leaderboard', 0x2196F3, function () {
      self.saveToLeaderboard(self.selectedName, finalScore);
    });

    // Play again + Profile buttons
    var bottomY = saveY + 56;
    createButton(this, W / 2 - 80, bottomY, 140, 40, 'Main Lagi', 0x4CAF50, function () {
      self.scene.start('MenuScene');
    });
    createButton(this, W / 2 + 80, bottomY, 140, 40, 'Lihat Profil', 0x9C27B0, function () {
      self.scene.start('ProfileScene');
    });
  }

  _calcCategory(score) {
    if (score >= 200) return 'Legenda Bumi';
    if (score >= 120) return 'Pahlawan Ekologi';
    if (score >= 60) return 'Pejuang Lingkungan';
    return 'Pemula Hijau';
  }

  saveToLeaderboard(name, score) {
    try {
      var stored = localStorage.getItem('ecoMission_leaderboard');
      var lb = stored ? JSON.parse(stored) : [];
      lb.push({ name: name, score: score, date: new Date().toISOString().slice(0, 10) });
      lb.sort(function (a, b) { return b.score - a.score; });
      lb = lb.slice(0, 10);
      localStorage.setItem('ecoMission_leaderboard', JSON.stringify(lb));
    } catch (e) {
      // localStorage not available
    }

    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var saved = this.add.text(W / 2, H * 0.52, '✅ Tersimpan!', {
      fontFamily: 'Poppins', fontSize: '14px', fontStyle: '700', color: '#4CAF50'
    }).setOrigin(0.5).setDepth(100);
    this.tweens.add({
      targets: saved, alpha: 0, duration: 1500, delay: 1000,
      onComplete: function () { saved.destroy(); }
    });
  }
}

// ============================================================
// ProfileScene — Player Profile & Avatar
// ============================================================
class ProfileScene extends Phaser.Scene {
  constructor() { super({ key: 'ProfileScene' }); }

  create() {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;

    var bg = this.add.graphics();
    bg.fillStyle(0x0a1628, 1);
    bg.fillRect(0, 0, W, H);

    this.add.text(W / 2, 28, 'Profil Pemain', {
      fontFamily: 'Poppins', fontSize: Math.min(W * 0.06, 24) + 'px',
      fontStyle: '700', color: '#4CAF50'
    }).setOrigin(0.5);

    // Load saved avatar
    var savedAvatar = { skin: 0xDEB887, outfit: 0x2196F3 };
    try {
      var stored = localStorage.getItem('ecoMission_avatar');
      if (stored) savedAvatar = JSON.parse(stored);
    } catch (e) {}

    this.avatarSkin = savedAvatar.skin || 0xDEB887;
    this.avatarOutfit = savedAvatar.outfit || 0x2196F3;

    // Avatar display
    this.avatarGfx = this.add.graphics();
    this.drawAvatar(W / 2, 100);

    // Skin tone buttons
    this.add.text(W / 2, 160, 'Warna Kulit:', {
      fontFamily: 'Poppins', fontSize: '12px', color: '#bdbdbd'
    }).setOrigin(0.5);

    var skinTones = [
      { color: 0xFFDBAC, label: 'Terang' },
      { color: 0xDEB887, label: 'Sedang' },
      { color: 0x8D5524, label: 'Gelap' }
    ];
    var skinBtnW = 60;
    var skinStartX = W / 2 - (skinTones.length * (skinBtnW + 8)) / 2 + skinBtnW / 2;

    this.skinCircles = [];
    skinTones.forEach(function (st, si) {
      var sx = skinStartX + si * (skinBtnW + 8);
      var cont = self.add.container(sx, 184);
      var circle = self.add.graphics();
      circle.fillStyle(st.color, 1);
      circle.fillCircle(0, -4, 14);
      if (self.avatarSkin === st.color) {
        circle.lineStyle(2, 0x4CAF50, 1);
        circle.strokeCircle(0, -4, 16);
      }
      var label = self.add.text(0, 16, st.label, {
        fontFamily: 'Poppins', fontSize: '9px', color: '#e0e0e0'
      }).setOrigin(0.5);
      cont.add([circle, label]);
      cont.setSize(skinBtnW, 40);
      cont.setInteractive(new Phaser.Geom.Rectangle(-skinBtnW / 2, -20, skinBtnW, 40), Phaser.Geom.Rectangle.Contains);
      self.skinCircles.push({ gfx: circle, color: st.color });
      cont.on('pointerdown', function () {
        self.avatarSkin = st.color;
        self.drawAvatar(W / 2, 100);
        self.saveAvatar();
        self.skinCircles.forEach(function (sc) {
          sc.gfx.clear();
          sc.gfx.fillStyle(sc.color, 1);
          sc.gfx.fillCircle(0, -4, 14);
          if (self.avatarSkin === sc.color) {
            sc.gfx.lineStyle(2, 0x4CAF50, 1);
            sc.gfx.strokeCircle(0, -4, 16);
          }
        });
      });
    });

    // Outfit buttons
    this.add.text(W / 2, 216, 'Pakaian:', {
      fontFamily: 'Poppins', fontSize: '12px', color: '#bdbdbd'
    }).setOrigin(0.5);

    var outfits = [
      { color: 0x2196F3, label: 'Biru' },
      { color: 0x4CAF50, label: 'Hijau' },
      { color: 0xff5252, label: 'Merah' }
    ];
    var outfitStartX = W / 2 - (outfits.length * (skinBtnW + 8)) / 2 + skinBtnW / 2;

    this.outfitRects = [];
    outfits.forEach(function (ot, oi) {
      var ox = outfitStartX + oi * (skinBtnW + 8);
      var cont = self.add.container(ox, 240);
      var rect = self.add.graphics();
      rect.fillStyle(ot.color, 1);
      rect.fillRoundedRect(-14, -10, 28, 20, 4);
      if (self.avatarOutfit === ot.color) {
        rect.lineStyle(2, 0xffd54f, 1);
        rect.strokeRoundedRect(-16, -12, 32, 24, 4);
      }
      var label = self.add.text(0, 16, ot.label, {
        fontFamily: 'Poppins', fontSize: '9px', color: '#e0e0e0'
      }).setOrigin(0.5);
      cont.add([rect, label]);
      cont.setSize(skinBtnW, 40);
      cont.setInteractive(new Phaser.Geom.Rectangle(-skinBtnW / 2, -20, skinBtnW, 40), Phaser.Geom.Rectangle.Contains);
      self.outfitRects.push({ gfx: rect, color: ot.color });
      cont.on('pointerdown', function () {
        self.avatarOutfit = ot.color;
        self.drawAvatar(W / 2, 100);
        self.saveAvatar();
        self.outfitRects.forEach(function (or2) {
          or2.gfx.clear();
          or2.gfx.fillStyle(or2.color, 1);
          or2.gfx.fillRoundedRect(-14, -10, 28, 20, 4);
          if (self.avatarOutfit === or2.color) {
            or2.gfx.lineStyle(2, 0xffd54f, 1);
            or2.gfx.strokeRoundedRect(-16, -12, 32, 24, 4);
          }
        });
      });
    });

    // Stats
    var sm = this.game.scoreManager;
    var statsY = 280;
    this.add.text(W / 2, statsY, '📊 Statistik', {
      fontFamily: 'Poppins', fontSize: '16px', fontStyle: '700', color: '#ffd54f'
    }).setOrigin(0.5);

    var xp = (sm && sm.xp) || 0;
    var lvl = (sm && (sm.playerLevel || sm.level)) || 1;
    var badges = (sm && sm.badges) || [];
    var highScore = 0;
    try {
      var lb = JSON.parse(localStorage.getItem('ecoMission_leaderboard') || '[]');
      if (lb.length > 0) highScore = lb[0].score;
    } catch (e) {}

    var stats = [
      '⭐ Total XP: ' + xp,
      '📈 Level: ' + lvl,
      '🏆 Lencana: ' + badges.length,
      '🥇 Skor Tertinggi: ' + highScore
    ];
    stats.forEach(function (s, si) {
      self.add.text(W / 2, statsY + 24 + si * 22, s, {
        fontFamily: 'Poppins', fontSize: '13px', color: '#e0e0e0'
      }).setOrigin(0.5);
    });

    // Leaderboard
    var lbY = statsY + 24 + stats.length * 22 + 16;
    this.add.text(W / 2, lbY, '🏅 Leaderboard', {
      fontFamily: 'Poppins', fontSize: '16px', fontStyle: '700', color: '#ffd54f'
    }).setOrigin(0.5);

    var leaderboard = [];
    try {
      leaderboard = JSON.parse(localStorage.getItem('ecoMission_leaderboard') || '[]');
    } catch (e) {}

    if (leaderboard.length === 0) {
      this.add.text(W / 2, lbY + 24, 'Belum ada data', {
        fontFamily: 'Poppins', fontSize: '12px', color: '#9E9E9E'
      }).setOrigin(0.5);
    } else {
      var listH = Math.min(leaderboard.length, 10) * 22;
      var maskY = lbY + 18;
      var maxListH = H - maskY - 60;

      leaderboard.slice(0, 10).forEach(function (entry, ei) {
        var entryY = lbY + 24 + ei * 22;
        if (entryY < maskY + maxListH) {
          var medal = ei === 0 ? '🥇' : (ei === 1 ? '🥈' : (ei === 2 ? '🥉' : (ei + 1) + '.'));
          self.add.text(W / 2, entryY, medal + ' ' + entry.name + ' — ' + entry.score, {
            fontFamily: 'Poppins', fontSize: '12px', color: '#e0e0e0'
          }).setOrigin(0.5);
        }
      });
    }

    // Back button
    createButton(this, W / 2, H - 36, Math.min(W * 0.5, 180), 40, 'Kembali', 0x9E9E9E, function () {
      self.scene.start('MenuScene');
    });
  }

  drawAvatar(x, y) {
    if (this.avatarGfx) this.avatarGfx.clear();
    // Head (circle)
    this.avatarGfx.fillStyle(this.avatarSkin, 1);
    this.avatarGfx.fillCircle(x, y - 16, 18);
    // Eyes
    this.avatarGfx.fillStyle(0x333333, 1);
    this.avatarGfx.fillCircle(x - 7, y - 20, 3);
    this.avatarGfx.fillCircle(x + 7, y - 20, 3);
    // Smile
    this.avatarGfx.lineStyle(2, 0x333333, 1);
    this.avatarGfx.beginPath();
    this.avatarGfx.arc(x, y - 12, 8, 0.2, Math.PI - 0.2, false);
    this.avatarGfx.strokePath();
    // Body (rectangle)
    this.avatarGfx.fillStyle(this.avatarOutfit, 1);
    this.avatarGfx.fillRoundedRect(x - 16, y + 4, 32, 36, 6);
    // Arms
    this.avatarGfx.fillStyle(this.avatarSkin, 1);
    this.avatarGfx.fillRoundedRect(x - 24, y + 8, 8, 24, 3);
    this.avatarGfx.fillRoundedRect(x + 16, y + 8, 8, 24, 3);
  }

  saveAvatar() {
    try {
      localStorage.setItem('ecoMission_avatar', JSON.stringify({
        skin: this.avatarSkin,
        outfit: this.avatarOutfit
      }));
    } catch (e) {}
  }
}

// ============================================================
// LevelSelectScene — Level Selection
// ============================================================
class LevelSelectScene extends Phaser.Scene {
  constructor() { super({ key: 'LevelSelect' }); }

  create() {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;

    var bg = this.add.graphics();
    bg.fillStyle(0x0a1628, 1);
    bg.fillRect(0, 0, W, H);

    this.add.text(W / 2, 28, 'Pilih Level', {
      fontFamily: 'Poppins', fontSize: Math.min(W * 0.06, 24) + 'px',
      fontStyle: '700', color: '#4CAF50'
    }).setOrigin(0.5);

    var levels = [
      { num: 1, name: 'Pemilahan Sampah', scene: 'Level1Scene', icon: '♻️' },
      { num: 2, name: 'Polusi Udara', scene: 'Level2Scene', icon: '🏭' },
      { num: 3, name: 'Pencemaran Air', scene: 'Level3Scene', icon: '💧' },
      { num: 4, name: 'Energi Terbarukan', scene: 'Level4Scene', icon: '⚡' },
      { num: 5, name: 'Tantangan Kota', scene: 'Level5Scene', icon: '🏙️' }
    ];

    var sm = this.game.scoreManager;
    var btnW = Math.min(W * 0.85, 320);
    var btnH = 52;
    var startY = 72;
    var gap = 12;

    levels.forEach(function (lv, li) {
      var by = startY + li * (btnH + gap);
      var unlocked = self._isUnlocked(sm, lv.num);

      var cont = self.add.container(W / 2, by + btnH / 2);
      var cardBg = self.add.graphics();
      if (unlocked) {
        cardBg.fillStyle(0x16213e, 1);
        cardBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
        cardBg.lineStyle(2, 0x4CAF50, 0.7);
        cardBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
      } else {
        cardBg.fillStyle(0x1a1a2e, 0.6);
        cardBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
        cardBg.lineStyle(2, 0x555555, 0.4);
        cardBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
      }

      var icon = self.add.text(-btnW / 2 + 20, 0, unlocked ? lv.icon : '🔒', {
        fontSize: '22px'
      }).setOrigin(0, 0.5);

      var numText = self.add.text(-btnW / 2 + 52, -8, 'Level ' + lv.num, {
        fontFamily: 'Poppins', fontSize: '14px', fontStyle: '700',
        color: unlocked ? '#ffffff' : '#666666'
      }).setOrigin(0, 0.5);

      var nameText = self.add.text(-btnW / 2 + 52, 12, lv.name, {
        fontFamily: 'Poppins', fontSize: '11px',
        color: unlocked ? '#bdbdbd' : '#555555'
      }).setOrigin(0, 0.5);

      cont.add([cardBg, icon, numText, nameText]);
      cont.setSize(btnW, btnH);

      if (unlocked) {
        cont.setInteractive(new Phaser.Geom.Rectangle(-btnW / 2, -btnH / 2, btnW, btnH), Phaser.Geom.Rectangle.Contains);
        cont.on('pointerdown', function () {
          var header = document.getElementById('ui-header');
          var bottomNav = document.getElementById('ui-bottom-nav');
          if (header) header.style.display = '';
          if (bottomNav) bottomNav.style.display = '';
          self.scene.start(lv.scene);
        });
      }
    });

    // Back button
    var backY = startY + levels.length * (btnH + gap) + 16;
    createButton(this, W / 2, backY, Math.min(W * 0.5, 180), 40, 'Kembali', 0x9E9E9E, function () {
      self.scene.start('MenuScene');
    });
  }

  _isUnlocked(sm, levelNum) {
    if (levelNum === 1) return true;
    if (sm && typeof sm.canUnlockLevel === 'function') {
      return sm.canUnlockLevel(levelNum);
    }
    // Fallback: check score thresholds
    var score = sm ? (sm.ecoScore !== undefined ? sm.ecoScore : (sm.score || 0)) : 0;
    var thresholds = [0, 0, 30, 60, 100, 150];
    return score >= (thresholds[levelNum] || 0);
  }
}

// ============================================================
// StatsScene — Statistics
// ============================================================
class StatsScene extends Phaser.Scene {
  constructor() { super({ key: 'StatsScene' }); }

  create() {
    var W = this.cameras.main.width;
    var H = this.cameras.main.height;
    var self = this;

    var bg = this.add.graphics();
    bg.fillStyle(0x0a1628, 1);
    bg.fillRect(0, 0, W, H);

    this.add.text(W / 2, 28, 'Statistik', {
      fontFamily: 'Poppins', fontSize: Math.min(W * 0.06, 24) + 'px',
      fontStyle: '700', color: '#4CAF50'
    }).setOrigin(0.5);

    var sm = this.game.scoreManager;
    var ecoScore = sm ? (sm.ecoScore !== undefined ? sm.ecoScore : (sm.score || 0)) : 0;
    var lives = sm ? (sm.lives !== undefined ? sm.lives : 3) : 3;
    var xp = sm ? (sm.xp || 0) : 0;
    var playerLevel = sm ? (sm.playerLevel || sm.level || 1) : 1;
    var badges = sm ? (sm.badges || []) : [];

    // Overview stats
    var statsY = 64;
    var statItems = [
      { icon: '🌿', label: 'Eco Score', value: ecoScore.toString() },
      { icon: '❤️', label: 'Nyawa', value: lives.toString() },
      { icon: '⭐', label: 'Total XP', value: xp.toString() },
      { icon: '📈', label: 'Level Pemain', value: playerLevel.toString() }
    ];

    var cardW = Math.min((W - 30) / 2 - 4, 155);
    var cardH = 64;
    var cardGap = 8;
    var cardStartX = (W - (cardW * 2 + cardGap)) / 2 + cardW / 2;

    statItems.forEach(function (st, si) {
      var col = si % 2;
      var row = Math.floor(si / 2);
      var cx = cardStartX + col * (cardW + cardGap);
      var cy = statsY + row * (cardH + cardGap) + cardH / 2;

      var g = self.add.graphics();
      g.fillStyle(0x16213e, 1);
      g.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 10);

      self.add.text(cx, cy - 14, st.icon + ' ' + st.label, {
        fontFamily: 'Poppins', fontSize: '11px', color: '#bdbdbd'
      }).setOrigin(0.5);

      self.add.text(cx, cy + 10, st.value, {
        fontFamily: 'Poppins', fontSize: '20px', fontStyle: '700', color: '#ffffff'
      }).setOrigin(0.5);
    });

    // Completed levels
    var compY = statsY + 2 * (cardH + cardGap) + 16;
    this.add.text(W / 2, compY, '📋 Level Selesai', {
      fontFamily: 'Poppins', fontSize: '15px', fontStyle: '700', color: '#ffd54f'
    }).setOrigin(0.5);

    var levelNames = ['Pemilahan Sampah', 'Polusi Udara', 'Pencemaran Air', 'Energi Terbarukan', 'Tantangan Kota'];
    var completedLevels = (sm && sm.completedLevels) || [];

    levelNames.forEach(function (ln, li) {
      var completed = completedLevels.indexOf(li + 1) !== -1;
      // Fallback: if no completedLevels tracked, consider unlockable levels as partial completion
      if (!completed && sm) {
        var canUnlock = typeof sm.canUnlockLevel === 'function' ? sm.canUnlockLevel(li + 2) : false;
        if (canUnlock && li < 4) completed = true;
      }
      var icon = completed ? '✅' : '⬜';
      self.add.text(W / 2, compY + 24 + li * 20, icon + ' Level ' + (li + 1) + ': ' + ln, {
        fontFamily: 'Poppins', fontSize: '12px',
        color: completed ? '#4CAF50' : '#9E9E9E'
      }).setOrigin(0.5);
    });

    // Badges
    var badgeY = compY + 24 + levelNames.length * 20 + 16;
    this.add.text(W / 2, badgeY, '🏆 Lencana', {
      fontFamily: 'Poppins', fontSize: '15px', fontStyle: '700', color: '#ffd54f'
    }).setOrigin(0.5);

    var badgeDescriptions = {
      'Pahlawan Sampah': 'Memilah semua sampah dengan benar',
      'Ahli Energi Hijau': 'Memilih 4+ energi terbarukan',
      'Penjaga Air': 'Membersihkan 80%+ air',
      'Ahli Kebijakan': 'Memilih kebijakan terbaik',
      'Penyelamat Kota': 'Menyelesaikan Tantangan Kota'
    };
    var badgeIcons = {
      'Pahlawan Sampah': '♻️',
      'Ahli Energi Hijau': '⚡',
      'Penjaga Air': '💧',
      'Ahli Kebijakan': '📋',
      'Penyelamat Kota': '🏙️'
    };

    if (badges.length === 0) {
      this.add.text(W / 2, badgeY + 24, 'Belum ada lencana', {
        fontFamily: 'Poppins', fontSize: '12px', color: '#9E9E9E'
      }).setOrigin(0.5);
    } else {
      badges.forEach(function (b, bi) {
        var bName = (typeof b === 'string') ? b : (b.name || '');
        var icon = badgeIcons[bName] || '🏅';
        var desc = badgeDescriptions[bName] || '';
        self.add.text(W / 2, badgeY + 24 + bi * 36, icon + ' ' + bName, {
          fontFamily: 'Poppins', fontSize: '13px', fontStyle: '700', color: '#e0e0e0'
        }).setOrigin(0.5);
        if (desc) {
          self.add.text(W / 2, badgeY + 40 + bi * 36, desc, {
            fontFamily: 'Poppins', fontSize: '10px', color: '#9E9E9E'
          }).setOrigin(0.5);
        }
      });
    }

    // Back button
    createButton(this, W / 2, H - 36, Math.min(W * 0.5, 180), 40, 'Kembali', 0x9E9E9E, function () {
      self.scene.start('MenuScene');
    });
  }
}

// ============================================================
// Game Config & Initialization
// ============================================================
var gameConfig = {
  type: Phaser.AUTO,
  width: window.innerWidth,
  height: window.innerHeight,
  parent: 'game-canvas',
  backgroundColor: (typeof GAME_CONFIG !== 'undefined' && GAME_CONFIG.COLORS) ? GAME_CONFIG.COLORS.DARK : '#0a1628',
  scene: [MenuScene, Level1Scene, QuizScene, Level2Scene, Level3Scene, Level4Scene, Level5Scene, ResultScene, ProfileScene, LevelSelectScene, StatsScene],
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 0 }, debug: false }
  },
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  input: {
    activePointers: 2
  }
};

var game = new Phaser.Game(gameConfig);

// ---- Bottom Nav Event Handlers ----
(function () {
  var navBtns = document.querySelectorAll('#ui-bottom-nav .nav-btn');
  if (navBtns && navBtns.length) {
    navBtns.forEach(function (btn) {
      btn.addEventListener('touchstart', function (e) {
        e.preventDefault();
        var targetScene = this.getAttribute('data-scene');
        if (targetScene && game && game.scene) {
          var activeScenes = game.scene.getScenes(true);
          if (activeScenes.length > 0) {
            activeScenes[0].scene.start(targetScene);
          }
        }
      });
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var targetScene = this.getAttribute('data-scene');
        if (targetScene && game && game.scene) {
          var activeScenes = game.scene.getScenes(true);
          if (activeScenes.length > 0) {
            activeScenes[0].scene.start(targetScene);
          }
        }
      });
    });
  }
})();

// ---- Modal Close Handlers ----
(function () {
  var factClose = document.getElementById('factClose');
  if (factClose) {
    factClose.addEventListener('touchstart', function (e) {
      e.preventDefault();
      var modal = document.getElementById('factModal');
      if (modal) modal.style.display = 'none';
    });
    factClose.addEventListener('click', function (e) {
      e.preventDefault();
      var modal = document.getElementById('factModal');
      if (modal) modal.style.display = 'none';
    });
  }

  var gameOverRetry = document.getElementById('gameOverRetry');
  if (gameOverRetry) {
    gameOverRetry.addEventListener('touchstart', function (e) {
      e.preventDefault();
      var modal = document.getElementById('gameOverModal');
      if (modal) modal.style.display = 'none';
    });
    gameOverRetry.addEventListener('click', function (e) {
      e.preventDefault();
      var modal = document.getElementById('gameOverModal');
      if (modal) modal.style.display = 'none';
    });
  }
})();
