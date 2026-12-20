import * as T from 'three';
import { V, sin, cos, max, min, clamp } from './math.js';
import { cameras, spans, pinLocations } from '../data/scene.js';

import { software } from './software.js';
export function createViewport(canvas, overlay, model, clock, reduce, ui) {
  const { scene, carousel, wheel } = model;
  const camera = new T.OrthographicCamera(-15, 15, 10, -10, 0.1, 150),
    eye = V();
  const webgl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  let renderer, sun, ambient, edge, cpu;
  if (webgl) {
    renderer = new T.WebGLRenderer({ canvas, context: webgl, alpha: true, antialias: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    sun = new T.DirectionalLight(0xffedd5, 2.5);
    sun.position.set(-11, 20, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, {
      left: -15,
      right: 15,
      bottom: -15,
      top: 15,
      near: 1,
      far: 60
    });
    sun.shadow.normalBias = 0.022;
    sun.shadow.bias = -0.00025;
    sun.shadow.camera.updateProjectionMatrix();
    ambient = new T.HemisphereLight(0xfff5e7, 0xf0b99d, 1.55);
    edge = new T.DirectionalLight(0xffcea1, 1.2);
    edge.position.set(5, 7, -10);
    scene.add(sun, ambient, edge);
  }

  if (!webgl) cpu = software(canvas, camera, eye, model);
  let mode = 0,
    cameraAnim = null,
    fromView = null,
    toView = null,
    angleOffset = 0,
    zoom = 1;
  let W, H, mobile, drawW, drawH, view;
  function goal(m) {
    let a = cameras[m].slice(),
      span = spans[m];
    a[3] = max(a[3], (span * H) / W / (mobile ? 0.97 : 0.69)) * zoom;
    a[4] += angleOffset;
    a[6] = m === 2 ? 1 : 0;
    return a;
  }
  function cam() {
    if (cameraAnim) {
      let p = cameraAnim.effect.getComputedTiming().progress ?? 1;
      view = fromView.map((v, i) => v + (toView[i] - v) * p);
      view[3] += sin(p * Math.PI) * 2.2;
      view[5] += sin(p * Math.PI) * 0.163;
      if (p >= 1) {
        cameraAnim.cancel();
        cameraAnim = null;
        view = toView.slice();
      }
    }
    let [x, y, z, h, a, b] = view,
      w = (h * W) / H;
    let cx = mobile ? 0.5 : 0.64,
      cy = mobile ? (mode === 3 ? 0.711 : 0.63) : 0.508;
    wheel.visible = carousel.visible = view[6] < 0.93;
    camera.near = 0.1 + 49.23 * view[6];
    camera.left = -w * cx;
    camera.right = w * (1 - cx);
    camera.bottom = -h * (1 - cy);
    camera.top = h * cy;
    eye.set(sin(a) * cos(b), sin(b), cos(a) * cos(b));
    camera.position
      .copy(eye)
      .multiplyScalar(52)
      .add(V(x, y, z));
    camera.lookAt(x, y, z);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  function fly() {
    if (cameraAnim) cameraAnim.cancel();
    fromView = view.slice();
    toView = goal(mode);
    cameraAnim = clock(reduce ? 1 : 1180, 1, 'cubic-bezier(.64,0,.19,1)');
    cameraAnim.play();
  }
  function resize() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    mobile = matchMedia('(max-width:850px) and (orientation:portrait)').matches;
    overlay.width = W;
    overlay.height = H;
    let f = webgl ? min(1.65, devicePixelRatio) : min(1.4, 1350 / W);
    drawW = Math.round(W * f);
    drawH = Math.round(H * f);
    if (renderer) renderer.setSize(drawW, drawH, false);
    else cpu.dimensions(drawW, drawH);
    cameraAnim?.cancel();
    cameraAnim = null;
    view = goal(mode);
    cam();
  }
  function project(vec) {
    let q = vec.clone().project(camera);
    return { x: (q.x + 1) * 0.5 * W, y: (1 - q.y) * 0.5 * H, z: q.z };
  }
  function where(obj) {
    return project(obj.getWorldPosition(V()));
  }

  const targets = pinLocations.map((v) => V(...v));
  function pinLayout() {
    targets.forEach((target, i) => {
      const p = project(target);
      ui.pins[i].x = clamp(p.x, 55, W - 60);
      ui.pins[i].y = max(p.y, 46);
    });
  }
  function draw(night) {
    if (renderer) {
      sun.intensity = 2.31 - night * 1.95;
      ambient.intensity = 1.56 - night * 0.89;
      edge.intensity = 1.15 - night * 0.55;
      ambient.color.set(0xfff8ef).lerp(new T.Color(0x779eff), night);
    }

    cam();
    scene.updateMatrixWorld();
    if (!mode) pinLayout();
    if (renderer) renderer.render(scene, camera);
    else cpu.render(view, night);
  }
  function snap() {
    cameraAnim?.cancel();
    cameraAnim = null;
    view = goal(mode);
  }
  return {
    get W() {
      return W;
    },
    get H() {
      return H;
    },
    get view() {
      return view;
    },
    get angle() {
      return angleOffset;
    },
    get flying() {
      return !!cameraAnim;
    },
    project,
    where,
    resize,
    draw,
    visit(next) {
      mode = next;
      angleOffset = 0;
      zoom = 1;
      fly();
    },
    rotate(angle) {
      angleOffset = angle;
      snap();
    },
    zoomBy(delta) {
      zoom = clamp(zoom * Math.exp(delta * 0.00078), 0.56, 1.35);
      snap();
    },
    dispose() {
      cameraAnim?.cancel();
      sun?.shadow.dispose();
      renderer?.dispose();
    }
  };
}
