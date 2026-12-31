const width = 80;
const height = 22;
const chars = ".,-~:;=!*#$@";

let A = 0;
let B = 0;

function render() {
  const output = Array(width * height).fill(" ");
  const zBuffer = Array(width * height).fill(0);

  const cosA = Math.cos(A);
  const sinA = Math.sin(A);
  const cosB = Math.cos(B);
  const sinB = Math.sin(B);

  for (let theta = 0; theta < 2 * Math.PI; theta += 0.07) {
    const cost = Math.cos(theta);
    const sint = Math.sin(theta);

    for (let phi = 0; phi < 2 * Math.PI; phi += 0.02) {
      const cosp = Math.cos(phi);
      const sinp = Math.sin(phi);

      const circleX = 2 + cost;
      const circleY = sint;

      const x =
        circleX * (cosB * cosp + sinA * sinB * sinp) -
        circleY * cosA * sinB;

      const y =
        circleX * (sinB * cosp - sinA * cosB * sinp) +
        circleY * cosA * cosB;

      const z = cosA * circleX * sinp + circleY * sinA;
      const depth = 1 / (z + 5);

      const screenX = Math.floor(width / 2 + 30 * depth * x);
      const screenY = Math.floor(height / 2 - 15 * depth * y);

      const normal =
        cosp * cost * sinB -
        cosA * cost * sinp -
        sinA * sint +
        cosB * (cosA * sint - cost * sinA * sinp);

      const luminanceIndex = Math.max(
        0,
        Math.min(
          chars.length - 1,
          Math.floor((normal + 1) * 0.5 * (chars.length - 1))
        )
      );

      const index = screenX + width * screenY;

      if (
        screenX >= 0 &&
        screenX < width &&
        screenY >= 0 &&
        screenY < height &&
        depth > zBuffer[index]
      ) {
        zBuffer[index] = depth;
        output[index] = chars[luminanceIndex];
      }
    }
  }

  process.stdout.write(
    "\x1b[H" +
    Array.from(
      { length: height },
      (_, row) =>
        output.slice(row * width, (row + 1) * width).join("")
    ).join("\n")
  );
}

process.stdout.write("\x1b[2J\x1b[H");

const timer = setInterval(() => {
  render();
  A += 0.07;
  B += 0.03;
}, 30);

process.on("SIGINT", () => {
  clearInterval(timer);
  process.stdout.write("\n");
  process.exit(0);
});
