// A small soft ball of light, drawn once and used for every speck of dust.
export function softDot(rgb) {
  const dot = document.createElement('canvas');
  dot.width = dot.height = 32;
  const pen = dot.getContext('2d'), fade = pen.createRadialGradient(16, 16, 0, 16, 16, 16);
  fade.addColorStop(0, `rgba(${rgb},1)`);
  fade.addColorStop(0.35, `rgba(${rgb},.55)`);
  fade.addColorStop(1, `rgba(${rgb},0)`);
  pen.fillStyle = fade;
  pen.fillRect(0, 0, 32, 32);
  return dot;
}
