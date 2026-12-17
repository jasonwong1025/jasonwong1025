// Bright cores in the 2000 × 1158 Carina photograph. The first eight get longer rays.
const stars = [
  [730, 126],
  [812, 228],
  [1742, 278],
  [1516, 368],
  [531, 714],
  [422, 957],
  [1855, 1091],
  [902, 447],
  [1137, 32],
  [1832, 31],
  [1558, 44],
  [205, 48],
  [502, 52],
  [998, 56],
  [1417, 73],
  [343, 74],
  [1674, 134],
  [1839, 182],
  [1092, 188],
  [109, 211],
  [1446, 223],
  [398, 223],
  [1217, 280],
  [980, 324],
  [248, 344],
  [615, 389],
  [1389, 429],
  [435, 438],
  [69, 460],
  [1215, 525],
  [327, 538],
  [875, 590],
  [608, 598],
  [1862, 629],
  [985, 674],
  [29, 744],
  [659, 800],
  [1582, 838],
  [242, 871],
  [1320, 964],
  [1721, 990],
  [996, 1017],
  [1439, 1025],
  [155, 1036],
  [548, 1059],
  [307, 1068],
  [572, 244],
  [1881, 320],
  [1103, 400],
  [766, 407],
  [1820, 443],
  [1363, 568],
  [1603, 688],
  [219, 693],
  [936, 827],
  [703, 1034],
  [1614, 1114],
  [845, 48],
  [1597, 247],
  [1636, 425],
  [774, 919],
  [1917, 942],
  [1180, 1117],
  [1289, 90],
  [1293, 694],
  [1195, 835],
  [1957, 106],
  [1160, 648],
  [1438, 760],
  [409, 808],
  [1033, 531],
  [1867, 788],
  [893, 1121],
  [1131, 988],
  [110, 871],
];
export function lightSky(sky) {
  const layer = document.createElement('div');
  layer.className = 'starlight';
  layer.setAttribute('aria-hidden', 'true');
  stars.forEach(([x, y], i) => {
    const star = document.createElement('i');
    const duration = (i < 8 ? 5 : 3.2) + ((i * 17) % 37) / 13;
    star.style.left = x / 20 + '%';
    star.style.top = (y / 1158) * 100 + '%';
    star.style.animationDuration = duration + 's';
    star.style.animationDelay = -((i * 0.618034) % 1) * duration + 's';
    layer.append(star);
  });
  sky.append(layer);
  new IntersectionObserver(([entry]) => {
    layer.hidden = !entry.isIntersecting;
  }).observe(sky.parentElement);
}
