const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let mirrors = [];
let lightSource = { x: 100, y: 300, angle: 0 };
let goal = { x: 700, y: 300, radius: 20 };

document.addEventListener("click", (e) => {
  let rect = canvas.getBoundingClientRect();
  let x = e.clientX - rect.left;
  let y = e.clientY - rect.top;
  mirrors.push({ x, y, angle: Math.PI / 4 });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "r" && mirrors.length > 0) {
    mirrors[mirrors.length - 1].angle += Math.PI / 8;
  }
});

function drawLight() {
  ctx.strokeStyle = "yellow";
  ctx.lineWidth = 2;

  let x = lightSource.x;
  let y = lightSource.y;
  let angle = lightSource.angle;
  let steps = 5;

  ctx.beginPath();
  ctx.moveTo(x, y);

  for (let bounce = 0; bounce < 5; bounce++) {
    let dx = Math.cos(angle) * 1000;
    let dy = Math.sin(angle) * 1000;
    let hit = null;
    let minDist = Infinity;

    for (let m of mirrors) {
      let mx = m.x, my = m.y;
      let dist = Math.hypot(mx - x, my - y);
      if (dist < minDist && dist < 50) {
        minDist = dist;
        hit = m;
      }
    }

    if (hit) {
      ctx.lineTo(hit.x, hit.y);
      angle = -angle; // crude reflection
      x = hit.x;
      y = hit.y;
    } else {
      ctx.lineTo(x + dx, y + dy);
      break;
    }
  }
  ctx.stroke();

  // Check goal
  let dxGoal = goal.x - x;
  let dyGoal = goal.y - y;
  if (Math.hypot(dxGoal, dyGoal) < goal.radius) {
    ctx.fillStyle = "lime";
    ctx.font = "32px Arial";
    ctx.fillText("You Win!", 300, 200);
  }
}

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Goal
  ctx.beginPath();
  ctx.arc(goal.x, goal.y, goal.radius, 0, Math.PI * 2);
  ctx.fillStyle = "cyan";
  ctx.fill();

  // Light Source
  ctx.fillStyle = "yellow";
  ctx.beginPath();
  ctx.arc(lightSource.x, lightSource.y, 10, 0, Math.PI * 2);
  ctx.fill();

  // Mirrors
  ctx.fillStyle = "white";
  mirrors.forEach(m => {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.angle);
    ctx.fillRect(-20, -2, 40, 4);
    ctx.restore();
  });

  drawLight();
  requestAnimationFrame(gameLoop);
}

gameLoop();
