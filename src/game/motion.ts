// @ts-nocheck -- imported game code written for looser compiler settings
export interface MotionBody {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  omega: number;
  z: number;
  tiltX: number;
  tiltY: number;
  dragging: boolean;
  pointerId: number;
  pointerX: number;
  pointerY: number;
  grabX: number;
  grabY: number;
}

export function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function smoothstep(start: number, end: number, value: number): number {
  const t = clamp((value - start) / (end - start), 0, 1);
  return t * t * (3 - 2 * t);
}

export function createMotionBody(x = 0, y = 0): MotionBody {
  return {
    x, y, vx: 0, vy: 0, angle: 0, omega: 0, z: 0,
    tiltX: 0, tiltY: 0, dragging: false, pointerId: -1,
    pointerX: 0, pointerY: 0, grabX: 0, grabY: 0,
  };
}

export function beginDrag(body: MotionBody, pointerId: number, x: number, y: number, width: number, height: number): void {
  body.dragging = true;
  body.pointerId = pointerId;
  body.pointerX = x;
  body.pointerY = y;

  const dx = x - body.x;
  const dy = y - body.y;
  const cos = Math.cos(-body.angle);
  const sin = Math.sin(-body.angle);
  body.grabX = clamp(dx * cos - dy * sin, -width * 0.48, width * 0.48);
  body.grabY = clamp(dx * sin + dy * cos, -height * 0.48, height * 0.48);
}

export function stepMotion(
  body: MotionBody,
  dt: number,
  width: number,
  height: number,
  vw: number,
  vh: number,
  inertia: number
): void {
  const substeps = dt > 0.012 ? 2 : 1;
  const hdt = dt / substeps;

  for (let i = 0; i < substeps; i++) {
    if (body.dragging) {
      const cos = Math.cos(body.angle);
      const sin = Math.sin(body.angle);
      const rx = body.grabX * cos - body.grabY * sin;
      const ry = body.grabX * sin + body.grabY * cos;
      const fx = (body.pointerX - body.x - rx) * 460;
      const fy = (body.pointerY - body.y - ry) * 460;

      body.vx += (fx - body.vx * 26) * hdt;
      body.vy += (fy - body.vy * 26) * hdt;
      body.x += body.vx * hdt;
      body.y += body.vy * hdt;
      body.omega += ((rx * fy - ry * fx) / inertia - body.omega * 9.5) * hdt;
      body.angle += body.omega * hdt;
    } else {
      body.vx *= Math.exp(-4.8 * hdt);
      body.vy *= Math.exp(-4.8 * hdt);
      body.omega *= Math.exp(-5.8 * hdt);
      if (Math.hypot(body.vx, body.vy) < 0.4) body.vx = body.vy = 0;
      if (Math.abs(body.omega) < 0.004) body.omega = 0;
      body.x += body.vx * hdt;
      body.y += body.vy * hdt;
      body.angle += body.omega * hdt;
    }

    const cos = Math.abs(Math.cos(body.angle));
    const sin = Math.abs(Math.sin(body.angle));
    const halfW = cos * width * 0.5 + sin * height * 0.5;
    const halfH = sin * width * 0.5 + cos * height * 0.5;
    const minX = Math.min(vw * 0.5, halfW + 8);
    const maxX = Math.max(vw * 0.5, vw - halfW - 8);
    const minY = Math.min(vh * 0.5, halfH + 8);
    const maxY = Math.max(vh * 0.5, vh - halfH - 8);
    const bounce = body.dragging ? 0.1 : 0.44;

    if (body.x < minX) {
      body.x = minX;
      if (body.vx < 0) {
        body.omega -= body.vy * 0.0012;
        body.vx = -body.vx * bounce;
      }
    } else if (body.x > maxX) {
      body.x = maxX;
      if (body.vx > 0) {
        body.omega += body.vy * 0.0012;
        body.vx = -body.vx * bounce;
      }
    }

    if (body.y < minY) {
      body.y = minY;
      if (body.vy < 0) {
        body.omega += body.vx * 0.0012;
        body.vy = -body.vy * bounce;
      }
    } else if (body.y > maxY) {
      body.y = maxY;
      if (body.vy > 0) {
        body.omega -= body.vx * 0.0012;
        body.vy = -body.vy * bounce;
      }
    }
  }

  if (Math.abs(body.angle) > Math.PI * 2) {
    body.angle %= Math.PI * 2;
  }
}

export function updateBodyPose(body: MotionBody, dt: number, width: number, height: number, isPack: boolean, shake = 0): void {
  body.z += ((body.dragging ? 1 : 0) - body.z) * Math.min(1, dt * 16);
  const cos = Math.cos(-body.angle);
  const sin = Math.sin(-body.angle);
  const localVx = body.vx * cos - body.vy * sin;
  const localVy = body.vx * sin + body.vy * cos;
  const tiltFactor = isPack ? 0.011 : 0.009;
  const grabFactor = isPack ? 3.5 : 2.8;
  const maxTilt = isPack ? 14 : 10;
  const grabY = body.dragging ? body.grabX / (width * 0.5) * grabFactor * body.z : 0;
  const grabX = body.dragging ? -body.grabY / (height * 0.5) * grabFactor * body.z : 0;

  body.tiltY += (
    clamp(localVx * tiltFactor + grabY + shake, -maxTilt, maxTilt) - body.tiltY
  ) * Math.min(1, dt * 14);
  body.tiltX += (
    clamp(-localVy * tiltFactor + grabX, -maxTilt, maxTilt) - body.tiltX
  ) * Math.min(1, dt * 14);
}