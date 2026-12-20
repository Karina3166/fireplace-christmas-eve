/* MediaPipe 手部骨架加载器。
 *
 * 所有资源（bundle / wasm / 模型）都由 build-minimal.py 内联进 html，
 * 运行时不发起任何网络请求，也能在 file:// 下工作：
 *   - wasm 和模型是 gzip+base64，运行时用 DecompressionStream 解开；
 *   - wasm 的 loader.js / wasm 用 Blob URL 交给 MediaPipe；
 *   - 模型用 modelAssetBuffer 直接内存喂进去，不走 URL。
 */
(function (global) {
  'use strict';

  var ready = null, landmarker = null, lastErr = null;

  function b64ToBytes(b64) {
    var bin = atob(b64), n = bin.length, out = new Uint8Array(n);
    for (var i = 0; i < n; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function gunzip(bytes) {
    if (typeof DecompressionStream === 'undefined') {
      return Promise.reject(new Error('这个浏览器不支持 DecompressionStream'));
    }
    var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).arrayBuffer().then(function (buf) {
      return new Uint8Array(buf);
    });
  }

  function load() {
    if (ready) return ready;
    ready = (async function () {
      if (!global.__MP) throw new Error('骨架运行时没内联进来');
      var wasm = await gunzip(b64ToBytes(global.__MP_WASM_GZ));
      var model = await gunzip(b64ToBytes(global.__MP_MODEL_GZ));
      var loader = document.getElementById('mp-wasm-loader').textContent;
      var jsUrl = URL.createObjectURL(new Blob([loader], { type: 'text/javascript' }));
      var wasmUrl = URL.createObjectURL(new Blob([wasm], { type: 'application/wasm' }));
      landmarker = await global.__MP.HandLandmarker.createFromOptions(
        { wasmLoaderPath: jsUrl, wasmBinaryPath: wasmUrl },
        {
          baseOptions: { modelAssetBuffer: model, delegate: 'CPU' },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.35,
          minTrackingConfidence: 0.4
        }
      );
      return landmarker;
    })().catch(function (e) {
      lastErr = e;
      ready = null;
      throw e;
    });
    return ready;
  }

  function detect(canvas, ts) {
    if (!landmarker) return null;
    try { return landmarker.detectForVideo(canvas, ts); }
    catch (e) { lastErr = e; return null; }
  }

  global.XmasHandTrack = {
    load: load,
    detect: detect,
    isReady: function () { return !!landmarker; },
    error: function () { return lastErr; }
  };
})(window);
