"""Offline Playwright smoke test for the inline Christmas tree page.

Run python dev/gesture_test.py [path/to/index.html]. The browser is temporary.
Real MediaPipe inference runs on frames from a painted canvas. After that, only
the video detector's return value is replaced, so the production gesture state
machines, video frame scheduling, animation and DOM updates are still exercised.
"""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


def browser_path():
    """Allow the pre-installed local headless shell to differ from the Python client."""
    base = Path(os.environ.get("LOCALAPPDATA", "")) / "ms-playwright"
    for pattern in ("chromium_headless_shell-*/*/chrome-headless-shell.exe",
                    "chromium-*/*/chrome.exe"):
        binaries = sorted(base.glob(pattern), reverse=True)
        if binaries:
            return str(binaries[0])
    return None


# Never use a hardware camera or fall back to the native getUserMedia method.
# Chromium's fake-device flag is a second independent safeguard.
FAKE_MEDIA = """
() => {
    const api = navigator.mediaDevices;
    window.testMedia = {calls: 0, stream: null};
    Object.defineProperty(api, 'getUserMedia', {value: async constraints => {
        if (!constraints.video || constraints.audio) throw Error('Expected video only');
        const t = window.testMedia;
        t.calls++;
        const cv = document.createElement('canvas');
        cv.width = 640; cv.height = 480;
        const ctx = cv.getContext('2d');
        let frame = 0;
        const paint = () => {
            ctx.fillStyle = '#16396f'; ctx.fillRect(0, 0, 640, 480);
            ctx.fillStyle = '#ffcb77'; ctx.fillRect((++frame * 8) % 560, 210, 75, 55);
        };
        paint();
        t.stream = cv.captureStream(24);
        const timer = setInterval(() => {
            if (!t.stream.active) clearInterval(timer);
            else paint();
        }, 42);
        return t.stream;
    }});
}
"""

PROBE = """
() => {
    const t = window.gtest = {
        modelFrames: 0, modelResult: null, synthetic: false,
        pose: 'open', x: .52, y: .52, scale: .09, frames: 0
    };
    // Coordinates in palm-length units, adjusted for the detector's aspect ratio.
    const points = () => {
        const {x,y,scale:s,pose} = t;
        const p = [[0,0],[-.42,-.15],[-.65,-.32],[-.88,-.41],[-1.16,-.47]];
        for (const dx of [-.34, 0, .31, .6]) {
            p.push([dx,-1], [dx,-1.36], [dx,-1.69], [dx,-2.04]);
            if (pose === 'fist') p.splice(p.length-2, 2, [dx,-1.03], [dx,-.64]);
        }
        if (pose === 'fist') p[4] = [-.91,-.8];
        if (pose === 'pinch') {
            p[4] = [-.65,-1.22]; p[7] = [-.46,-1.46]; p[8] = [-.63,-1.23];
        }
        return p.map(([u,v]) => ({x: x + u*s*.75, y: y + (v+.8)*s, z: 0}));
    };
    const original = XmasHandTrack.detect.bind(XmasHandTrack);
    XmasHandTrack.detect = (canvas, stamp) => {
        if (!t.synthetic) {
            const r = original(canvas, stamp);
            if (r && Array.isArray(r.landmarks)) {
                t.modelFrames++;
                t.modelResult = {hands: r.landmarks.length, w:canvas.width, h:canvas.height,
                    rgb:[...canvas.getContext('2d').getImageData(2,2,1,1).data].slice(0,3)};
            }
            return r;
        }
        t.frames++;
        if (t.pose === 'swipe') t.x = (t.frames % 2) ? .25 : .75;
        return {landmarks: t.pose === 'absent' ? [] : [points()]};
    };
}
"""


def test_page(page, html):
    page.add_init_script(f"({FAKE_MEDIA})();")
    page.route("http://**/*", lambda r: r.abort())
    page.route("https://**/*", lambda r: r.abort())
    page.goto(html.as_uri(), wait_until="domcontentloaded")
    wait = page.wait_for_function
    js = page.evaluate
    wait("() => typeof XmasHandTrack !== 'undefined' && typeof XmasHand !== 'undefined'")
    js(PROBE)
    js("() => document.getElementById('enterTree').click()")
    js("() => document.getElementById('treeIntro')?.click()")
    wait("() => !!window.testMedia && !!camera && cards.length > 0")
    # Supply two mock photos in the isolated context if the album is empty.
    js("""() => {
        if (photos.length >= 2) return;
        const canvas = document.createElement('canvas');
        canvas.width = 120; canvas.height = 80;
        const ctx = canvas.getContext('2d');
        photos = ['#645e95','#aa6540'].map((color,i) => {
            ctx.fillStyle = color; ctx.fillRect(0,0,120,80);
            return {name:'test '+i, id:'test-'+i, src:canvas.toDataURL()};
        });
        rebuildCards();
    }""")
    assert js("testMedia.calls === 0"), "Unexpected camera access before gesture opt-in"
    js("() => document.getElementById('gestureBtn').click()")
    wait("() => !!XmasHandTrack.error() || gtest.modelFrames >= 3")
    stats = js("""() => ({
        ready:XmasHandTrack.isReady(),error:String(XmasHandTrack.error() || ''),
        frames:gtest.modelFrames, result:gtest.modelResult, mediaCalls:testMedia.calls
    })""")
    assert stats["ready"] and not stats["error"], stats
    assert stats["mediaCalls"] == 1 and stats["frames"] >= 3, stats
    assert stats["result"]["rgb"][2] > 80, stats
    print("PASS real MediaPipe on canvas video", json.dumps(stats), flush=True)

    def pose(name, x=.52, y=.52, scale=.13, frames=4):
        js("""cfg => Object.assign(gtest, cfg, {synthetic:true, frames:0}).pose""",
           {"pose":name, "x":x, "y":y, "scale":scale})
        wait("n => gtest.frames >= n", arg=frames)

    def camera_state():
        return js("() => ({yaw:yawOff, pitch:pitchOff, target:camRT, radius:camR})")

    pose("open", .55, .46, .08)
    wait("() => gesture.last?.fingers >= 4 && Math.abs(camR-camRT) < .5")
    far = camera_state()
    pose("open", .35, .62, .19)
    wait("() => Math.abs(camR-camRT) < .5")
    near = camera_state()
    assert abs(near["yaw"]-far["yaw"]) > .15, (far,near)
    assert abs(near["pitch"]-far["pitch"]) > .15, (far,near)
    assert far["radius"]-near["radius"] > 1, (far,near)
    print("PASS horizontal/vertical rotation and zoom", far, near, flush=True)

    def toggle(expected):
        wait("() => performance.now() > stageLockUntil")
        pose("fist")
        assert js("gesture.last.fingers <= 1 && gesture.machine.armedAt > 0")
        pose("open")
        wait("s => stage === s", arg=expected, timeout=4000)

    toggle("photo")
    wait("""() => scat > .98 && cards.length >= 2 &&
         cards.some(c => c.el.getBoundingClientRect().width > 0 && +getComputedStyle(c.el).opacity > .3)""")
    print("PASS fist-open scatter, visible photo ring", flush=True)
    last_swipe = js("gesture.swipeAt")
    pose("swipe", frames=2)
    wait("last => gesture.swipeAt > last && Math.abs(ringKick) > .05", arg=last_swipe, timeout=8000)
    print("PASS photo ring swipe", flush=True)
    pose("open")
    for i in (0, 1):
        pose("pinch", frames=5)
        wait("""i => {
            if (heldIdx !== i || !gesture.pinch.on) return false;
            const b = cards[i].el.getBoundingClientRect();
            return Math.abs(b.x+b.width/2-innerWidth/2) < 6 &&
                Math.abs(b.y+b.height/2-innerHeight/2) < 6 &&
                b.width > innerWidth*.2 && +getComputedStyle(cards[i].el).opacity > .8;
        }""", arg=i, timeout=8000)
        pose("open" if i == 0 else "absent")
        wait("() => heldIdx === -1 && !gesture.pinch.on")
        print("PASS centered photo", i+1, "and", "release" if i == 0 else "hand loss", flush=True)
    toggle("tree")
    wait("() => scat < .02 && cards.every(c => +getComputedStyle(c.el).opacity < .05)")
    print("PASS fist-open restore", flush=True)
    js("() => document.getElementById('gestureBtn').click()")
    wait("() => !gesture && testMedia.stream.getTracks().every(t => t.readyState === 'ended')")
    print("PASS gesture disabled, synthetic stream closed", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("html", type=Path, nargs="?",
                        default=Path(__file__).resolve().parents[1] / "圣诞贺卡.html")
    html = parser.parse_args().html.resolve(strict=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=browser_path(), headless=True,
            args=["--use-fake-device-for-media-stream", "--use-angle=swiftshader",
                  "--enable-unsafe-swiftshader", "--mute-audio"])
        page = browser.new_page(viewport={"width": 720, "height": 480}, device_scale_factor=.75)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)[:500]))
        try:
            test_page(page, html)
            assert not errors, errors
        except Exception:
            print("Page errors:", errors)
            if not page.is_closed():
                print("Diagnostic:", page.evaluate("""() => {
                    const result={};
                    for (const key of ['stage','scat','heldIdx','ringKick','gesture?.last?.fingers',
                        'gesture?.pinch?.on','gesture?.swipeAt','gtest?.pose','gtest?.frames',
                        'gtest?.modelFrames','testMedia?.calls','String(XmasHandTrack.error())']) {
                        try { result[key]=eval(key); } catch {}
                    }
                    return result;
                }"""))
            raise
        finally:
            browser.close()
    print("PASS all gesture checks")


if __name__ == "__main__":
    main()
