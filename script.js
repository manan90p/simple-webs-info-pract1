const canvas = document.querySelector("#field");
const ctx = canvas.getContext("2d");

const DPR = Math.min(window.devicePixelRatio || 1, 2);
const triangles = [];
const triangleCount = 32;
const maxSpeed = 0.9;
const triangleLinkDistance = 140;
const cursorLinkDistance = 160;

const mouse = {
  x: window.innerWidth / 2,
  y: window.innerHeight / 2,
  active: false,
};

const resize = () => {
  canvas.width = window.innerWidth * DPR;
  canvas.height = window.innerHeight * DPR;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
};

const randomTriangle = () => {
  const size = 8 + Math.random() * 12;
  return {
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    size,
    angle: Math.random() * Math.PI * 2,
    rotation: (Math.random() - 0.5) * 0.02,
    vx: (Math.random() - 0.5) * maxSpeed,
    vy: (Math.random() - 0.5) * maxSpeed,
  };
};

const init = () => {
  triangles.length = 0;
  for (let i = 0; i < triangleCount; i += 1) {
    triangles.push(randomTriangle());
  }
};

const wrap = (triangle) => {
  const margin = 60;
  if (triangle.x < -margin) triangle.x = window.innerWidth + margin;
  if (triangle.x > window.innerWidth + margin) triangle.x = -margin;
  if (triangle.y < -margin) triangle.y = window.innerHeight + margin;
  if (triangle.y > window.innerHeight + margin) triangle.y = -margin;
};

const drawTriangle = (triangle) => {
  const { x, y, size, angle } = triangle;
  const height = size * 0.9;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, -height / 2);
  ctx.lineTo(size / 2, height / 2);
  ctx.lineTo(-size / 2, height / 2);
  ctx.closePath();
  ctx.strokeStyle = "rgba(245, 243, 238, 0.45)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
};

const drawConnections = () => {
  ctx.strokeStyle = "rgba(245, 243, 238, 0.12)";
  ctx.lineWidth = 1;

  for (let i = 0; i < triangles.length; i += 1) {
    const a = triangles[i];
    for (let j = i + 1; j < triangles.length; j += 1) {
      const b = triangles[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dist = Math.hypot(dx, dy);
      if (dist < triangleLinkDistance) {
        const alpha = 0.18 * (1 - dist / triangleLinkDistance);
        ctx.strokeStyle = `rgba(245, 243, 238, ${alpha})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  if (!mouse.active) return;

  triangles.forEach((triangle) => {
    const dx = triangle.x - mouse.x;
    const dy = triangle.y - mouse.y;
    const dist = Math.hypot(dx, dy);
    if (dist < cursorLinkDistance) {
      const alpha = 0.2 * (1 - dist / cursorLinkDistance);
      ctx.strokeStyle = `rgba(245, 243, 238, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(triangle.x, triangle.y);
      ctx.lineTo(mouse.x, mouse.y);
      ctx.stroke();
    }
  });
};

const step = () => {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  drawConnections();

  triangles.forEach((triangle) => {
    triangle.x += triangle.vx;
    triangle.y += triangle.vy;
    triangle.angle += triangle.rotation;
    wrap(triangle);
    drawTriangle(triangle);
  });

  requestAnimationFrame(step);
};

const navButtons = document.querySelectorAll(".nav-btn");
const views = document.querySelectorAll(".view");

const setView = (viewName) => {
  views.forEach((view) => {
    const isActive = view.dataset.view === viewName;
    view.hidden = !isActive;
    view.classList.toggle("is-visible", isActive);
  });

  navButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.view === viewName);
  });
};

navButtons.forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});

window.addEventListener("resize", () => {
  resize();
  init();
});

window.addEventListener("mousemove", (event) => {
  mouse.x = event.clientX;
  mouse.y = event.clientY;
  mouse.active = true;
});

window.addEventListener("mouseleave", () => {
  mouse.active = false;
});

window.addEventListener("touchmove", (event) => {
  if (event.touches.length > 0) {
    mouse.x = event.touches[0].clientX;
    mouse.y = event.touches[0].clientY;
    mouse.active = true;
  }
});

window.addEventListener("touchend", () => {
  mouse.active = false;
});

resize();
init();
step();
