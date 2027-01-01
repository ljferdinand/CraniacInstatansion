/** The lot: 960 by 136, on a warm night. */
import { INK, type Pen, darker, drift, fade } from '../brush.ts';
import { type Art, fence, grass, gravel, hills, moon, signpost, sky, trees } from './art.ts';
import { type Food, food } from './things.ts';

const wheel = (p: Pen, x: number, y: number, r = 9.5) => {
  p.oval(x, y, r, r, { fill: '#1a1626', w: 0.9, lit: '#3d3754' }).oval(x, y, r * 0.62, r * 0.62, { fill: '#f1e6d6', shade: '#a99fb4', w: 0.5 })
    .oval(x, y, r * 0.44, r * 0.44, { fill: '#c9ccd9', shade: '#7c7f99', lit: '#ffffff', w: 0.5 }).oval(x, y, r * 0.13, r * 0.13, { fill: '#7c7f99', w: 0.3 });
};

function snackBar(p: Pen): void {
  p.shadow(132, 98, 108, 7, 0.7);
  // The projection booth, up on the roof, with a light on.
  p.box(48, 1, 66, 26, { fill: '#4d5478', shade: '#2f3355', lit: '#737cab', w: 0.9 });
  for (const y of [7, 13, 19]) p.line([49, y, 113, y + 0.3], '#383d60', 0.35);
  p.box(46, -2, 70, 4, { fill: '#2b2742', w: 0.8 });
  p.box(58, 6, 15, 20, { fill: '#33406d', shade: '#222a4c', w: 0.7 }).oval(70.5, 17, 0.7, 0.7, { fill: '#e6c66f', w: 0.3 });
  p.box(91, 5, 18, 10, { fill: '#ffd98a', w: 0.8, shade: '#f0a95c' }).line([100, 5, 100, 15], INK, 0.6).glow(100, 10, 22, '#ffc46b', 0.5);
  // Brick by brick, more or less.
  p.box(32, 32, 196, 64, { fill: p.ramp(0, 32, 0, 96, '#8f3442', '#a8404a', '#7c2c46'), w: 1.1 });
  p.within([32, 32, 228, 32, 228, 96, 32, 96], () => {
    for (let y = 36; y < 96; y += 4) {
      p.line([32, y, 228, y], '#6a2740', 0.3, { soft: false });
      for (let x = 32 + ((y >> 2) % 2) * 5; x < 228; x += 10) {
        p.line([x, y, x, y + 4], '#6a2740', 0.3, { soft: false, wob: 0 });
        if ((x * 7 + y * 13) % 9 < 2) p.box(x + 0.4, y + 0.4, 9.2, 3.2, fade((x + y) % 3 ? '#c75c55' : '#5f2140', 0.45));
      }
    }
    p.g.fillStyle = p.ramp(0, 32, 0, 44, 'rgba(20,10,35,0.75)', 'rgba(20,10,35,0)');
    p.g.fillRect(32, 32, 196, 12);
    p.g.fillStyle = p.ramp(0, 84, 0, 96, 'rgba(20,10,35,0)', 'rgba(20,10,35,0.55)');
    p.g.fillRect(32, 84, 196, 12);
  });
  // An awning in stripes.
  p.box(27, 24, 206, 6, { fill: '#f3d27a', shade: '#c98a4e', lit: '#fff0b8', w: 0.9 });
  for (let x = 28; x < 232; x += 17) {
    const c = ((x - 28) / 17) % 2 ? '#f6ead0' : '#d9483f';
    p.shape([x, 30, x + 17, 30, x + 17, 36.5, x + 13, 39.5, x + 4, 39.5, x, 36.5], { fill: c, shade: darker(c, 0.3), w: 0.6, by: [0, 1.6] });
  }
  // Windows and doors.
  p.box(60, 47, 32, 25, { fill: '#3a2338', w: 1 }).box(62, 49, 28, 21, { fill: p.ramp(0, 49, 0, 70, '#fff2bd', '#ffd27a', '#e99a55'), ink: null });
  p.within([62, 49, 90, 49, 90, 70, 62, 70], () => {
    p.oval(82, 65, 3.4, 4, '#a3603c').box(77, 68, 10, 6, '#a3603c').box(64, 60, 7, 10, '#c98048').box(65, 56, 5, 4, '#d9a05c');
  });
  p.line([76, 49, 76, 70], '#3a2338', 0.9).line([62, 59, 90, 59], '#3a2338', 0.8).glow(76, 60, 30, '#ffc46b', 0.45);
  p.box(103, 41, 34, 55, { fill: '#3a2338', w: 1 }).box(106, 44, 28, 52, { fill: p.ramp(0, 44, 0, 96, '#fff0b4', '#ffd078', '#c9744a'), ink: null });
  for (let y = 84; y < 96; y += 4) for (let x = 106; x < 134; x += 5.6) if (((x - 106) / 5.6 + y / 4) % 2 < 1) p.box(x, y, 5.6, 4, fade('#a83a3a', 0.55));
  p.shape([106, 44, 117, 47, 117, 94, 106, 96], { fill: '#7e2f3f', shade: '#55203a', w: 0.8 }).box(108.5, 50, 6, 16, { fill: '#f6cf80', w: 0.5 }).oval(115, 72, 0.7, 1.4, { fill: '#f0d080', w: 0.3 });
  p.glow(120, 66, 40, '#ffc46b', 0.55);
  // The restroom, round the side.
  p.box(171, 42, 34, 54, { fill: '#2a2140', w: 1 }).box(174, 45, 28, 51, { fill: '#4f9aa6', shade: '#2f6379', lit: '#86cdc9', w: 0.8 });
  for (const y of [49, 71]) p.box(178, y, 20, y === 49 ? 17 : 20, { fill: '#458c9b', shade: '#326b80', w: 0.4, by: [-1, -1] });
  p.oval(199.5, 69, 1.2, 1.2, { fill: '#e8c870', w: 0.4 });
  p.box(178, 33.5, 20, 8, { fill: '#f4ecd8', w: 0.7, shade: '#c2b3b0' }).text('WC', 188, 37.8, 6.4, '#2a2140');
  p.box(208, 59, 10, 13, { fill: '#caa052', shade: '#8d6640', lit: '#f3da93', w: 0.7 }).box(211.5, 63, 3, 5, { fill: '#2a1c2b', ink: null }).line([213, 63.5, 213, 67.5], '#f3da93', 0.4);
  // The ladder to the booth.
  for (const x of [35, 47]) p.line([x, 19, x, 97], INK, 2, { soft: false }).line([x - 0.2, 19, x - 0.2, 97], '#b9bdd3', 1, { soft: false });
  for (let y = 25; y < 96; y += 6.4) p.line([35, y, 47, y], INK, 1.9, { soft: false }).line([35, y - 0.2, 47, y - 0.2], '#9ba0bd', 0.9, { soft: false });
  // Light on the gravel.
  p.glow(120, 104, 44, '#ffbf6a', 0.55, 0.36).glow(76, 101, 34, '#ffbf6a', 0.24, 0.3);
  // The sign's box. Its letters are alight, so they're drawn as the game runs.
  p.box(128, 21, 3, 5, '#1a1428').box(212, 21, 3, 5, '#1a1428');
  p.box(120, 3, 104, 19, { fill: '#2b1e44', shade: '#170f2b', w: 1.1 }).box(122.5, 5.5, 99, 14, { fill: '#1d1435', ink: '#e8b85a', w: 0.6 });
}

function convertible(p: Pen): void {
  p.shadow(318, 107, 74, 6, 0.75);
  const teal = '#3fa0a6';
  p.shape([256, 97, 257, 86, 262, 82.5, 292, 81, 300, 81, 368, 81, 376, 84, 378, 88, 377, 98, 360, 101, 262, 101],
    { fill: p.ramp(0, 81, 0, 101, '#8ed8cf', teal, teal, '#256b80'), w: 1.1, shade: '#1f5873', lit: '#d4f7e4', by: [0.4, 2.4] });
  // A fin, a stripe and a lot of chrome.
  p.shape([352, 81.5, 380, 78, 378, 86, 360, 86], { fill: teal, shade: '#256b80', lit: '#b6ece0', w: 0.8 }).oval(377.5, 83, 1.5, 2, { fill: '#ff6a5a', w: 0.4 }).glow(378, 83, 6, '#ff5a4a', 0.5);
  p.line([258, 91, 300, 90.4, 376, 91], '#f4f7f4', 1.2).line([258, 92.4, 376, 92.4], '#1f5873', 0.4);
  p.box(254, 95, 14, 4, { fill: '#dfe3ec', shade: '#8a8fa9', w: 0.7 }).box(366, 95, 14, 4, { fill: '#dfe3ec', shade: '#8a8fa9', w: 0.7 });
  p.oval(259.5, 87.5, 2.4, 3, { fill: '#fff3c4', w: 0.6, shade: '#d9b56a' });
  p.line([300, 84, 299, 100], '#1f5873', 0.6).line([337, 84, 338, 100], '#1f5873', 0.6).box(329, 87, 5, 1.4, { fill: '#eef1f6', w: 0.4 });
  // Red seats, and the folded roof behind them.
  p.shape([300, 81.5, 302, 78, 342, 77, 352, 81.5], { fill: '#2b1230', w: 0.8 });
  p.shape([336, 81.5, 338, 70, 341, 67.5, 349, 68, 351, 71, 351, 81.5], { fill: '#d5474b', shade: '#8c2746', lit: '#f58d7a', w: 0.9 });
  for (const x of [341.5, 345, 348]) p.line([x, 70, x, 81], '#8c2746', 0.4);
  p.shape([352, 81, 354, 76, 366, 76, 372, 81], { fill: '#efe5d2', shade: '#b4a5ae', w: 0.8 });
  // The windshield, with the moon in it.
  p.shape([287, 82, 297, 65.5, 300, 65.5, 294, 82], { fill: 'rgba(190,230,240,0.45)', ink: '#dfe3ec', w: 1.1 }).line([291, 79, 297, 69], '#ffffff', 0.5);
  p.line([303, 78, 305, 71, 309, 70], INK, 1.3).oval(307, 72, 4.2, 1.6, { fill: null, ink: '#efe5d2', w: 0.8, open: false }, -0.5);
  wheel(p, 281, 99);
  wheel(p, 353, 99);
}

/** A speaker on a pole. */
function speaker(p: Pen, x: number, torn: boolean): void {
  p.shadow(x + 8, 106, 9, 2.2);
  p.box(x + 6.6, 66, 2.8, 40, { fill: '#707893', shade: '#434963', w: 0.6 }).box(x + 3, 103.5, 10, 2.8, { fill: '#575e7a', w: 0.6 });
  p.shape([x + 0.5, 58, x + 3, 55.5, x + 13, 55.5, x + 15.5, 58, x + 15, 72, x + 1, 72], { fill: '#98b4b8', shade: '#5c7488', lit: '#d5ebdd', w: 0.9 });
  p.oval(x + 8, 63, 5, 5.2, { fill: '#2d3148', w: 0.6 });
  if (torn) p.shape([x + 5, 59, x + 8, 63, x + 6, 67, x + 10, 64, x + 12, 66, x + 10, 61.5, x + 11, 59.5], { fill: '#0c0918', ink: '#c9b99c', w: 0.4 }).line([x + 9, 66, x + 11, 70, x + 10, 74], '#c96a4e', 0.5);
  else for (let k = -3; k <= 3; k += 1.5) p.line([x + 8 - Math.sqrt(20 - k * k), 63 + k, x + 8 + Math.sqrt(20 - k * k), 63 + k], '#98b4b8', 0.5);
  p.oval(x + 8, 70, 1.1, 1.1, { fill: '#e8b85a', w: 0.4 }).line([x + 3, 72, x + 1, 82, x + 4, 92, x + 7, 96], '#221b33', 0.7);
}

const RED = '#c8453d';
function wagon(p: Pen): void {
  p.shadow(515, 108, 92, 6.5, 0.8);
  // Roof rack, pillars and glass.
  p.line([482, 59, 482, 63], INK, 1.2).line([574, 59, 574, 63], INK, 1.2).line([478, 58.5, 580, 58.5], INK, 1.9).line([478, 58.2, 580, 58.2], '#cfd3e0', 0.9);
  p.shape([466, 81, 478, 63.5, 482, 61.5, 582, 61.5, 588, 64, 592, 81], { fill: RED, shade: '#8a2844', lit: '#f28a6a', w: 1.1, by: [0.4, 1.2] });
  const glass = (...pts: number[]) => p.shape(pts, { fill: p.ramp(0, 64, 0, 81, '#1f3a5c', '#3f7f9c', '#7fc4c4'), w: 0.8 }).within(pts, () => {
    p.line([pts[0] + 6, 80, pts[0] + 13, 64], 'rgba(230,250,250,0.55)', 2, { soft: false }).line([pts[0] + 10, 80, pts[0] + 17, 64], 'rgba(230,250,250,0.35)', 0.7, { soft: false });
    p.box(pts[4] - 11, 74, 9, 10, fade('#14243f', 0.8));
  });
  glass(471, 80, 481, 65, 510, 65, 510, 80);
  glass(514, 80, 514, 65, 547, 65, 547, 80);
  glass(551, 80, 551, 65, 581, 65, 586, 80);
  p.line([486, 80, 486, 65], RED, 1.6).line([486.9, 80, 486.9, 65], INK, 0.4);
  // The long body, half of it pretending to be wood.
  p.shape([440, 97, 440, 88, 443, 83.5, 452, 80.5, 470, 79.8, 590, 79.8, 593, 84, 592.5, 98, 584, 101, 448, 101],
    { fill: p.ramp(0, 80, 0, 101, '#e8604c', RED, RED, '#8a2844'), w: 1.1, shade: '#7c2341', lit: '#ffb08a', by: [0.4, 2.2] });
  p.shape([458, 86, 590, 86, 590, 94.5, 458, 94.5], { fill: '#c98a52', ink: '#f1ddb4', w: 0.9 });
  for (const [y, a] of [[87.6, 0.5], [89.3, 0.35], [91, 0.5], [92.8, 0.35]]) p.line([459, y, 490, y + 0.5, 530, y - 0.4, 560, y + 0.4, 589, y], fade('#6d3a2c', a), 0.5);
  for (const x of [471, 512, 551]) p.line([x, 80.5, x + (x === 471 ? 1.5 : 0), 100], INK, 0.7, { soft: false });
  for (const x of [502, 541, 566]) p.box(x, 83, 6, 1.5, { fill: '#eef1f6', shade: '#9ca1b8', w: 0.4 });
  p.oval(443.5, 87, 2.4, 3, { fill: '#fff3c4', w: 0.7, shade: '#d9b56a' }).box(589, 83, 4, 7, { fill: '#ff7a5e', w: 0.6 }).glow(592, 86, 8, '#ff5a3a', 0.35);
  p.box(436, 94.5, 14, 4.5, { fill: '#dfe3ec', shade: '#8a8fa9', lit: '#ffffff', w: 0.8 }).box(583, 94.5, 13, 4.5, { fill: '#dfe3ec', shade: '#8a8fa9', lit: '#ffffff', w: 0.8 });
  p.box(441.5, 90.3, 8, 3, { fill: '#7c7f99', w: 0.5 }).box(576, 96, 9, 4, { fill: '#f4ecd8', w: 0.5 }).text('25 CENT', 580.5, 98.1, 2.7, '#2a3a6d');
  for (const x of [460, 564]) wheel(p, x, 98.5, 10);
}

const hole = [747, 24, 752, 20, 757, 25, 757, 32, 754, 37, 766, 39, 772, 46, 772, 52, 764, 50, 763, 62, 766, 80, 757, 80, 753, 66, 750, 80, 741, 80, 744, 62, 743, 51, 734, 55, 731, 49, 738, 40, 749, 37, 746, 31];
function screen(p: Pen): void {
  for (const x of [690, 814]) {
    p.shadow(x + 3, 96, 12, 2.5);
    p.box(x, 78, 6, 18, { fill: '#454b70', shade: '#282b4a', w: 0.8 });
  }
  p.line([692, 94, 812, 83], '#282b4a', 1.6, { soft: false }).line([692, 83, 812, 94], '#282b4a', 1.6, { soft: false });
  p.shape([666, 5, 838, 4, 839, 83, 667, 84], { fill: '#24203e', w: 1.2 }).shape([671, 8.5, 833, 8, 833.5, 80, 671, 80.5], { fill: p.ramp(0, 8, 0, 80, '#5c6db4', '#7f8dca', '#6573b6', '#43508f'), ink: null });
  p.within([671, 8.5, 833, 8, 833.5, 80, 671, 80.5], () => {
    p.wash(670, 8, 164, 72, '#aab8ec', 0.1, 14).wash(670, 8, 164, 72, '#2c2f72', 0.12, 12);
    for (let x = 691; x < 833; x += 20.5) p.line([x, 8, x, 80], '#4c5a9c', 0.35, { soft: false });
    p.g.fillStyle = p.ramp(0, 8, 0, 20, 'rgba(15,12,45,0.5)', 'rgba(15,12,45,0)');
    p.g.fillRect(670, 8, 164, 12);
    // Where he walked out.
    p.shape(hole, { fill: '#080615', ink: '#c3cdf2', w: 0.5, wob: 0.7 });
    for (const pts of [[757, 26, 764, 18, 770, 20], [733, 54, 724, 60, 719, 59], [772, 48, 783, 42, 788, 45], [741, 79, 733, 75], [747, 24, 742, 16]]) p.line(pts, '#c3cdf2', 0.4);
    p.shape([766, 39, 773, 44, 776, 41, 769, 37], { fill: '#93a1d8', w: 0.5 }).shape([736, 40, 730, 46, 728, 42], { fill: '#93a1d8', w: 0.5 });
  });
}

/** The film: a tomb at sunset, in glorious two-color. */
function film(p: Pen, state: number): void {
  const [x, y, w, h] = [671, 8, 163, 72.5];
  p.within([x, y, x + w, y, x + w, y + h, x, y + h], () => {
    if (state === 4) return void p.box(x, y, w, h, '#fffdf2');
    if (state === 3) {
      p.box(x, y, w, h, '#16101f').box(x + 6, y + 5, w - 12, h - 10, { fill: null, ink: '#e9d9b0', w: 1 }).box(x + 9, y + 8, w - 18, h - 16, { fill: null, ink: '#b84a3c', w: 0.5 });
      p.text('The End', x + w / 2 + 1.5, y + h / 2 + 2.5, 34, '#8c2a30', { font: 'Oleo Script' }).text('The End', x + w / 2, y + h / 2, 34, '#fbe9b8', { font: 'Oleo Script' });
      return;
    }
    p.box(x, y, w, h, p.ramp(0, y, 0, y + 54, '#4fa3a5', '#a8d3b4', '#fbe3a4', '#f5a964'));
    p.oval(767, 33, 8, 8, '#fff4cd').glow(767, 33, 34, '#fff0b8', 0.5);
    for (const [x1, x2, peak] of [[668, 730, 28], [782, 846, 22]]) {
      const m = (x1 + x2) / 2;
      p.shape([x1, 60, m, peak, x2, 60], { fill: '#d98c50', ink: '#5b2b2c', w: 0.5 }).shape([m, peak, x2, 60, m + 5, 60], { fill: '#8b4a3e', ink: null });
      for (let k = 6; k < 32; k += 5) p.line([m - k * 0.85, peak + k, m + k * 0.85, peak + k + 0.2], fade('#5b2b2c', 0.35), 0.3);
    }
    p.box(x, 59, w, 24, p.ramp(0, 59, 0, 82, '#f0b464', '#c9784a')).dabs(x, 61, w, 20, 140, ['#fbd48a', '#a85c40'], [5, 0.7], 0.5);
    p.shape([722, 53, 779, 53, 782, 57, 719, 57], { fill: '#f6dc9c', ink: '#5b2b2c', w: 0.6 }).box(724, 57, 53, 14, { fill: '#c98a52', ink: '#5b2b2c', w: 0.7, shade: '#93573f' });
    for (let k = 729; k < 775; k += 8) p.box(k, 59, 3.6, 10, { fill: '#e6bd78', ink: '#5b2b2c', w: 0.4 });
    if (state === 2) {
      // The star, arms folded.
      p.blob([750, 27, 744, 31, 744, 38, 747, 42, 740, 45, 737, 53, 743, 57, 743, 74, 749, 75, 751, 62, 754, 75, 761, 74, 761, 57, 767, 53, 764, 45, 757, 42, 759, 37, 758, 30], { fill: '#f7ecd0', ink: '#5b2b2c', w: 0.7, shade: '#c4a98c' });
      for (let k = 30; k < 74; k += 3.4) p.within([743, 28, 761, 28, 763, 76, 741, 76], () => p.line([740, k, 751, k + 1.4, 765, k - 0.6], '#a5846e', 0.4));
      p.shape([738, 49, 751, 52, 766, 48, 766, 52, 751, 56, 738, 53], { fill: '#efe0bf', ink: '#5b2b2c', w: 0.6 });
      p.box(746.5, 33.5, 3.6, 1.8, '#2a1620').box(753, 33.5, 3.6, 1.8, '#2a1620').line([746, 32, 750, 33.4], '#2a1620', 0.7).line([757, 32, 753, 33.4], '#2a1620', 0.7).line([748, 39, 751.5, 38, 755, 39], '#2a1620', 0.6);
    }
    // Scratches, and corners the lens never quite reached.
    for (const k of [688, 741, 742.5, 803]) p.line([k, y, k + 0.8, y + h], 'rgba(255,250,225,0.35)', 0.25);
    const g = p.g.createRadialGradient(752, 44, 40, 752, 44, 100);
    g.addColorStop(0, 'rgba(40,12,30,0)');
    g.addColorStop(1, 'rgba(40,12,30,0.6)');
    p.g.fillStyle = g;
    p.g.fillRect(x, y, w, h);
  });
}

export const lot: Art = {
  air: 'outdoors',
  light: { tint: '#c9c6ee', rim: '#ffcf96', from: -1, ground: 0.55 },
  layers: [
    { depth: 0.25, paint: (p, w) => { sky(p, w, 96); moon(p, 205, 20, 9.5); hills(p, w, 92, '#3b2f6b', 24, 5); } },
    { depth: 0.55, paint: (p, w) => { hills(p, w, 92, '#2a2456', 15, 9); trees(p, w, 94, 26, '#1d1c46', '#2b2a5e', 21); } },
    {
      depth: 1,
      paint: (p, w) => {
        trees(p, w, 94, 15, '#121331', '#26315a', 33);
        fence(p, 0, 36, 92);
        fence(p, 224, w, 92);
        gravel(p, w, 91);
        grass(p, 226, w, 93, 5, ['#1b2a45', '#26405a', '#141b38', '#3d5b62']);
        // Rows to park in, in lime that somebody walked through.
        for (let x = 240; x < 920; x += 72) p.g.globalAlpha = 0.3, p.stroke([x + 26, 107, x + 12, 120, x - 4, 134], '#e8dfd6', 1.8), p.g.globalAlpha = 1;
        // Ruts, and a puddle with the moon in it.
        p.g.globalAlpha = 0.35;
        p.stroke([0, 116, 90, 119, 220, 117, 420, 121, 610, 118, 820, 121, 960, 117], '#1a1430', 3).stroke([0, 126, 150, 129, 380, 127, 640, 131, 960, 127], '#1a1430', 3.4);
        p.g.globalAlpha = 1;
        p.oval(637, 128, 24, 3.2, { fill: '#5663a8', ink: '#1a1430', w: 0.5, shade: '#33397a' }).oval(643, 128, 4, 1, '#fdf0cf').line([622, 127, 634, 126.6], '#aebaf0', 0.4);
        signpost(p, 2, 58, 'OUT', 98, -1);
        signpost(p, 906, 58, 'SWINGS', 98, 1);
        snackBar(p);
        convertible(p);
        speaker(p, 384, true);
        speaker(p, 416, false);
        wagon(p);
        screen(p);
        // Somebody's popcorn, and somebody's cup.
        p.shape([866, 101, 872, 100, 873, 106, 868, 107], { fill: '#f4ecd8', shade: '#c9a5a5', w: 0.6 }).line([868, 100.6, 869.6, 106.6], '#d9483f', 0.9).dabs(873, 104, 12, 4, 12, ['#fff3cf', '#f3d27a'], [1.5, 1.2], 1);
        p.glow(752, 106, 96, '#8fa0ff', 0.12, 0.3);
      },
    },
  ],
  objects: {
    deadSpeaker: (p) => void p.oval(392, 63, 5, 5.2, { fill: '#2d3148', w: 0.6 }).shape([388, 60, 396, 60, 393, 67, 391, 67], { fill: '#f7f0dd', shade: '#c7b6b4', w: 0.6 }).oval(392, 63, 1.6, 1.6, { fill: '#d9483f', w: 0.4 }),
    hood: (p) => {
      p.shape([443, 82, 470, 80, 471, 88, 446, 90], { fill: '#1c1628', w: 0.8 });
      p.box(447, 82, 11, 6, { fill: '#5b6078', shade: '#343850', lit: '#8d93af', w: 0.6 }).box(459, 83, 9, 5, { fill: '#454a63', w: 0.6 }).line([449, 84.5, 456, 84.5], '#aab0cc', 0.6).line([450, 82, 455, 79, 462, 82], '#c8453d', 0.8).oval(463, 82.5, 2.2, 1.2, { fill: '#caa052', w: 0.4 });
      p.shape([470, 80, 461, 58, 442, 56, 447, 60.5, 459, 63, 467, 80.6], { fill: RED, shade: '#8a2844', lit: '#ffb08a', w: 1 }).line([452, 81, 455, 61], '#cfd3e0', 0.6);
    },
    frontDoor: (p) => {
      p.shape([473, 100, 473, 81, 482, 65, 511, 65, 511, 100], { fill: '#1a1428', w: 1 });
      p.shape([489, 99, 488, 88, 491, 85, 508, 85, 509, 99], { fill: '#d98a4e', shade: '#94503f', lit: '#f5bd80', w: 0.8 }).shape([498, 86, 499, 69, 502, 66.5, 509, 67, 510, 86], { fill: '#d98a4e', shade: '#94503f', lit: '#f5bd80', w: 0.8 });
      for (const x of [502, 506]) p.line([x, 69, x, 85], '#94503f', 0.4);
      p.shape([473, 82, 485, 80, 484, 86, 475, 88], { fill: '#4a2b3f', w: 0.6 });
      p.shape([473, 101, 468, 104, 468, 84, 472, 66, 475, 65, 474, 82], { fill: RED, shade: '#8a2844', w: 0.9 });
    },
    horn: (p) => void p.oval(480, 79, 3.6, 7.2, { fill: null, ink: INK, w: 2.2 }, 0.25).oval(480, 79, 3.6, 7.2, { fill: null, ink: '#efe5d2', w: 1.2 }, 0.25).line([478, 74, 481.6, 84], '#efe5d2', 0.7).oval(480, 79, 1.5, 2, { fill: '#e8b85a', w: 0.4 }),
    trunk: (p) => {
      p.shape([553, 88, 553, 65, 586, 64, 592, 82, 592, 88], { fill: '#1a1428', w: 1 });
      p.box(555, 85, 36, 4, { fill: '#3b2f47', w: 0.6 }).shape([554, 64, 586, 63.4, 591, 55, 588, 53.5, 556, 57], { fill: RED, shade: '#8a2844', lit: '#ffb08a', w: 1 }).line([588, 80, 588, 64], '#cfd3e0', 0.6);
      p.box(556, 75, 11, 10, { fill: '#a8794e', shade: '#6d4638', w: 0.7 }).line([556, 79, 567, 79], '#6d4638', 0.5).box(584, 78, 6, 7, { fill: '#4f8f96', shade: '#2f5c70', w: 0.6 });
    },
    ...Object.fromEntries((['pickles', 'sardines', 'marshmallows', 'licorice'] as Food[]).map((id) => [id, (p: Pen) => food(p, id, 576, 85)])),
    fuse: (p) => void p.box(460.5, 77, 6, 9.5, { fill: '#f0d27a', shade: '#b98a4a', w: 0.6 }).box(460.5, 77, 6, 2, { fill: '#dfe3ec', w: 0.4 }).box(460.5, 84.6, 6, 2, { fill: '#dfe3ec', w: 0.4 }).line([463.5, 79, 462.6, 82, 463.8, 84.4], '#c8453d', 0.6).glow(463.5, 81.5, 9, '#ffe08a', 0.4),
    headlight: (p) => void p.oval(463.5, 81, 5, 5, { fill: '#fff3c4', shade: '#c9a06a', w: 0.8 }).oval(463.5, 81, 6, 6, { fill: null, ink: '#cfd3e0', w: 0.8 }).glow(463.5, 81, 9, '#ffe9b0', 0.4),
    screen: film,
  },
  live: (p, t, on) => {
    // A sign that has nearly had enough.
    const tired = drift(t * 9, 4) > 0.72 && drift(t * 0.6, 8) > 0.1 ? 0.25 : 1;
    p.neon('Snack Bar', 172, 12.8, 13.5, '#ff5a72', { on: tired });
    for (let i = 0; i < 25; i++) {
      const lit = (i + Math.floor(t * 4)) % 3 !== 0;
      for (const y of [4, 21]) p.oval(122 + i * 4.16, y, 0.75, 0.75, lit ? '#ffe9a8' : '#7d5a44');
      if (lit && i % 3 === 1) p.glow(122 + i * 4.16, 4, 4, '#ffcf70', 0.35);
    }
    p.glow(172, 13, 60, '#ff5a72', 0.16 * tired, 0.6);
    // Moths, who can't leave the window alone.
    for (let i = 0; i < 4; i++) p.oval(100 + Math.sin(t * (2.1 + i * 0.7) + i * 2) * 11, 10 + Math.cos(t * (2.9 + i * 0.4) + i) * 6, 0.55, 0.3 + 0.3 * Math.abs(Math.sin(t * 24 + i)), '#fff0cc');
    const { screen: state = 0 } = on;
    if (state) {
      const flicker = 0.85 + 0.15 * drift(t * 14, 2);
      const color = state === 4 ? '#ffffff' : state === 3 ? '#c9b48a' : '#ffd79a';
      p.glow(752, 44, 150, color, (state === 4 ? 0.6 : 0.2) * flicker, 0.7).glow(752, 108, 120, color, 0.26 * flicker, 0.24);
      // The beam comes over everybody's heads from the booth.
      p.g.save();
      p.g.globalCompositeOperation = 'lighter';
      p.g.fillStyle = p.ramp(110, 0, 750, 0, 'rgba(255,240,200,0.3)', 'rgba(255,240,200,0.03)');
      p.g.beginPath();
      p.g.moveTo(108, 9);
      p.g.lineTo(671, 8);
      p.g.lineTo(671, 80);
      p.g.lineTo(108, 11);
      p.g.fill();
      p.g.restore();
      if (state < 3) for (let i = 0; i < 5; i++) {
        const [x, y] = [671 + ((Math.sin(i * 91 + Math.floor(t * 12) * 37) + 1) / 2) * 163, 8 + ((Math.cos(i * 57 + Math.floor(t * 12) * 53) + 1) / 2) * 72];
        p.oval(x, y, 0.4, 0.7, 'rgba(50,25,25,0.6)');
      }
    }
  },
};
