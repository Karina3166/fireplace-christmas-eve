/* 手部骨架后处理：把 MediaPipe 的 21 个关键点变成「手势语义」。
 *
 * 输入：landmarks（21 个 {x,y,z}，归一化到 0..1，MediaPipe 的约定）
 * 输出：{ fingers, ext, cx, cy, scale, pinch }
 *
 * 为什么这样判：
 * - 手指伸直时，指尖离手腕的距离一定大于近端指节（PIP）；
 *   弯曲时反过来。这个比值不受手的远近、左右手、旋转影响。
 * - 手的大小 scale（手腕→中指根）用来做「凑近镜头」的远近量。
 * - 全程只算几何，不需要肤色、不需要光线，所以比肤色填充率稳得多。
 */
(function (global) {
  'use strict';

  var WRIST = 0;
  var THUMB_TIP = 4;
  var IDX_MCP = 5, IDX_PIP = 6, IDX_TIP = 8;
  var MID_MCP = 9, MID_PIP = 10, MID_TIP = 12;
  var RNG_MCP = 13, RNG_PIP = 14, RNG_TIP = 16;
  var PNK_MCP = 17, PNK_PIP = 18, PNK_TIP = 20;

  var DEFAULTS = {
    extendRatio: 1.18,     // 指尖/近节 距离比 > 它就算伸直
    thumbSpread: 0.85,     // 拇指尖离食指根的距离 / 掌长
    zWeight: 0.45,         // 关键点 z 比较噪，距离里只取 45%
    pinchRatio: 0.30,      // 旧的单阈值判定（兼容用）
    pinchOn: 0.26,         // 兜底触发线（自适应没跑起来时用）
    pinchOff: 0.40,        // 兜底松开线
    pinchCd: 300,          // 两次捏合之间的最小间隔
    pinchSmooth: 0.6,      // 捏合分数的平滑（越大越跟手）
    pinchConfirm: 2,       // 连续几帧过线才算数
    pinchAdapt: 0.34,      // 自适应阈值取观测区间的这个位置触发（越大越容易触发）
    pinchAdaptOff: 0.55,   // 松开取这个位置
    pinchDecay: 0.0015,    // 观测上下限的缓慢回收速度
    fistMaxFingers: 1,     // ≤ 这么多指算握拳
    openMinFingers: 4,     // ≥ 这么多指算张开
    fistFrames: 3,         // 连续几帧握拳才待命
    openFrames: 2,         // 连续几帧张开才触发
    palmMs: 900,           // 从最后一次握拳到张开的时限
    cooldownMs: 1600       // 两次触发之间的冷却
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function dist(a, b, asp, zw) {
    var dx = (a.x - b.x) * asp;
    var dy = a.y - b.y;
    var dz = ((a.z || 0) - (b.z || 0)) * (zw === undefined ? 1 : zw);
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  /* 一帧的骨架 → 语义。lm 为 null 表示这一帧没检测到手。 */
  function analyze(lm, aspect, opts) {
    var o = assign({}, DEFAULTS, opts || {});
    if (!lm || lm.length < 21) return null;
    var asp = aspect > 0 ? aspect : 1;
    var wrist = lm[WRIST];
    var palm = dist(lm[MID_MCP], wrist, asp) || 1e-6;

    var ext = [];
    ext.push(dist(lm[THUMB_TIP], lm[IDX_MCP], asp) > palm * o.thumbSpread);
    var pairs = [[IDX_TIP, IDX_PIP], [MID_TIP, MID_PIP], [RNG_TIP, RNG_PIP], [PNK_TIP, PNK_PIP]];
    for (var i = 0; i < pairs.length; i++) {
      ext.push(dist(lm[pairs[i][0]], wrist, asp) > dist(lm[pairs[i][1]], wrist, asp) * o.extendRatio);
    }
    var n = 0;
    for (var k = 0; k < ext.length; k++) if (ext[k]) n++;

    /* 手掌中心：手腕与四个指根的平均，比单点稳 */
    var ids = [WRIST, IDX_MCP, MID_MCP, RNG_MCP, PNK_MCP];
    var sx = 0, sy = 0;
    for (var j = 0; j < ids.length; j++) { sx += lm[ids[j]].x; sy += lm[ids[j]].y; }
    var cx = sx / ids.length, cy = sy / ids.length;

    /* 捏合强度：指尖距离 ÷ 手宽（拇指根↔食指根）。
       手宽在「握拳/伸指/手往前倾斜」时都比掌长稳定，
       用掌长做分母会在手朝镜头倾时被压扁，比例虚高，捏不动。 */
    var handW = dist(lm[2], lm[5], asp, o.zWeight) || palm;
    var pinchScore = dist(lm[THUMB_TIP], lm[IDX_TIP], asp, o.zWeight) / handW;

    return {
      fingers: n,
      ext: ext,
      cx: cx, cy: cy,
      scale: palm,
      pinch: pinchScore < o.pinchRatio,
      pinchScore: pinchScore,
      handW: handW,
      tip: lm[IDX_TIP]
    };
  }

  /* 石头 → 布：连续帧确认 + 冷却 */
  function Machine(opts) {
    this.o = assign({}, DEFAULTS, opts || {});
    this.reset();
  }
  Machine.prototype.reset = function () {
    this.fistFrames = 0; this.openFrames = 0;
    this.armedAt = 0; this.lastFire = -1e9;
  };
  Machine.prototype.step = function (a, now) {
    var o = this.o, ev = [];
    if (!a) { this.reset(); return ev; }
    if (a.fingers <= o.fistMaxFingers) {
      this.fistFrames++; this.openFrames = 0;
      if (this.fistFrames >= o.fistFrames) this.armedAt = now;
    } else if (a.fingers >= o.openMinFingers) {
      this.openFrames++; this.fistFrames = 0;
      if (this.openFrames >= o.openFrames && this.armedAt &&
          now - this.armedAt <= o.palmMs && now - this.lastFire > o.cooldownMs) {
        this.lastFire = now;
        this.armedAt = 0;
        this.openFrames = 0;
        ev.push({ type: 'open', fingers: a.fingers });
      }
    } else {
      this.openFrames = 0; this.fistFrames = 0;
    }
    return ev;
  };

  /* 捏合：平滑 + 连续帧确认 + 自适应阈值（迟滞），起手/松手各一个干净边沿。
   *
   * 为什么自适应：不同人手、不同距离、不同摄像头，绝对比值能差一倍。
   * 与其写死一个数，不如边跑边看这双手的「最捏」和「最开」，
   * 把触发线放在两者之间的固定比例上——这也是「识别成功率」最大的来源。
   */
  function Pinch(opts) {
    this.o = assign({}, DEFAULTS, opts || {});
    this.reset();
  }
  Pinch.prototype.reset = function () {
    this.s = null; this.lo = -1; this.hi = -1;
    this.on = false; this.below = 0; this.above = 0;
    this.lastAt = -1e9;
    this.onT = this.o.pinchOn;
    this.offT = this.o.pinchOff;
  };
  Pinch.prototype.thresholds = function () {
    var o = this.o;
    if (this.lo >= 0 && this.hi >= 0) {
      var span = this.hi - this.lo;
      if (span > 0.22 && this.hi > 0.28) {
        this.onT = this.lo + span * o.pinchAdapt;
        this.offT = this.lo + span * o.pinchAdaptOff;
      } else {
        this.onT = o.pinchOn;
        this.offT = o.pinchOff;
      }
    }
    return this;
  };
  Pinch.prototype.step = function (a, now) {
    var o = this.o;
    if (!a || typeof a.pinchScore !== 'number' || !isFinite(a.pinchScore)) {
      this.on = false; this.s = null; this.below = 0; this.above = 0;
      return null;
    }
    var raw = clamp(a.pinchScore, 0, 4);
    this.s = (this.s === null) ? raw : this.s + (raw - this.s) * o.pinchSmooth;

    /* 观测这双手的区间；上下限缓慢回收，换人/换距离能重新适应 */
    if (this.lo < 0) { this.lo = this.hi = this.s; }
    if (this.s < this.lo) this.lo = this.s;
    else this.lo += (this.s - this.lo) * o.pinchDecay;
    if (this.s > this.hi) this.hi = this.s;
    else this.hi += (this.s - this.hi) * o.pinchDecay;
    this.thresholds();

    if (!this.on) {
      this.below = (this.s < this.onT) ? this.below + 1 : 0;
      if (this.below >= o.pinchConfirm) {
        this.on = true; this.below = 0; this.above = 0;
        if (now - this.lastAt >= o.pinchCd) {
          this.lastAt = now;
          return 'grab';
        }
      }
    } else {
      this.above = (this.s > this.offT) ? this.above + 1 : 0;
      if (this.above >= o.pinchConfirm) { this.on = false; this.above = 0; this.below = 0; return 'release'; }
    }
    return null;
  };
  function assign(t) {
    for (var i = 1; i < arguments.length; i++) {
      var s = arguments[i];
      if (s) for (var k in s) if (s.hasOwnProperty(k)) t[k] = s[k];
    }
    return t;
  }

  global.XmasHand = {
    analyze: analyze,
    Machine: Machine,
    Pinch: Pinch,
    DEFAULTS: DEFAULTS,
    version: '1.0.0'
  };
})(typeof window !== 'undefined' ? window : this);
