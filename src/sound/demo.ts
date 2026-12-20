// Original 16-bar arrangement. Rendered as PCM so playback and export use
// identical samples. A fixed seed makes the cymbals repeatable across sessions.
export function demoFile(): File {
  const rate = 44100,
    length = rate * 32;
  const bytes = new ArrayBuffer(44 + length * 2);
  const view = new DataView(bytes);
  const tag = (pos: number, s: string) =>
    [...s].forEach((c, i) => view.setUint8(pos + i, c.charCodeAt(0)));
  tag(0, "RIFF");
  view.setUint32(4, bytes.byteLength - 8, true);
  tag(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  tag(36, "data");
  view.setUint32(40, length * 2, true);

  const tau = Math.PI * 2;
  const chord = [
    [0, 7, 12, 15, 19],
    [-4, 3, 7, 12, 15],
    [3, 10, 14, 19, 22],
    [-2, 5, 10, 14, 17],
  ];
  const pitch = (n: number) => 55 * 2 ** (n / 12) * tau;
  const line = Array.from({ length: 256 }, (_, i) =>
    pitch(
      chord[Math.floor(i / 32) % 4][[1, 3, 2, 4, 1, 2, 3, 2][i % 8]] +
        (i < 128 ? 12 : 24),
    ),
  );
  let seed = 1633,
    prev = 0;
  for (let i = 0; i < length; i++) {
    const t = i / rate,
      b = t % 0.5,
      a = t % 0.125,
      step = Math.floor(t * 8);
    const c = chord[Math.floor(t / 4) % 4];
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    const kick =
      0.69 *
      Math.sin(tau * (51 * b + 2.9 * (1 - Math.exp(-58 * b)))) *
      Math.exp(-15 * b);
    const hat =
      (noise - prev) * (step % 4 === 2 ? 0.125 : 0.036) * Math.exp(-74 * a);
    prev = noise;
    const clap =
      t % 1 >= 0.5
        ? (0.24 * noise + 0.07 * Math.sin(1120 * b)) * Math.exp(-24 * b)
        : 0;
    const sub = pitch(c[0]) * b;
    const bass =
      (0.29 * Math.sin(sub) + 0.06 * Math.sin(2 * sub)) *
      Math.sin(tau * b) ** 2;
    let pad = 0;
    for (let j = 1; j < 5; j++)
      pad += 0.036 * Math.sin(pitch(c[j]) * t * 1.999);
    pad *= Math.min(1, (t % 4) * 5, (4 - (t % 4)) * 4);
    let arp = 0;
    for (let echo = 0; echo <= 2; echo++) {
      const n = step - 3 * echo;
      if (n < 0 || (n < 64 && n % 2)) continue;
      const phase = a * line[n];
      arp +=
        (0.13 * Math.sin(phase) + 0.04 * Math.sin(phase * 2.002)) *
        Math.min(1, a * 350, (0.125 - a) * 160) *
        Math.exp(-18 * a) *
        0.4 ** echo;
    }
    const master = Math.min(1, t * 500, (32 - t) * 2);
    view.setInt16(
      44 + i * 2,
      Math.tanh(kick + bass + hat + clap + pad + arp) * master * 31000,
      true,
    );
  }
  return new File([bytes], "Night Relay.wav", {
    type: "audio/wav",
    lastModified: 0,
  });
}
