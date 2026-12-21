// Run: node tests/territories.test.js
// Checks the historical territories drawn on the map: every layer the map asks for exists, and places
// fall on the right side of the borders that matter (the Central Highlands, the Mekong delta stages,
// the Tây Sơn years and the three colonial regions).
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const from = src.indexOf('const P=['), to = src.indexOf('const MARITIME_GROUPS');
assert.ok(from >= 0 && to > from, 'app.js has the period table and the territory data');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src.slice(from, to) + ";this.T={P,M,overlaySets,overlayFor}", ctx);
const { P, M, overlaySets, overlayFor } = ctx.T;

function inside([lat, lon], poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [a1, o1] = poly[i], [a2, o2] = poly[j];
    if ((a1 > lat) !== (a2 > lat) && lon < (o2 - o1) * (lat - a1) / (a2 - a1) + o1) c = !c;
  }
  return c;
}
// Is a place inside a layer as the map draws it (a shape made with vn() is also clipped to today's outline)?
function covers(key, place) {
  const shape = overlaySets[key];
  const parts = Array.isArray(shape[0][0]) ? shape : [shape];
  return parts.some(part => inside(place, part)) && (!shape.vn || inside(place, M));
}
const at = (year) => { const i = P.findIndex(p => year >= p[0] && year <= p[1]); return overlayFor(i, year); };
const layerHolding = (year, place) => [...at(year)].filter(l => l.t !== 'line' && covers(l.k, place)).map(l => l.k);

// Every layer for every year exists and is a usable shape.
for (let y = P[0][0]; y <= P[P.length - 1][1]; y++) {
  for (const l of at(y)) {
    const shape = overlaySets[l.k];
    assert.ok(shape, `${y}: layer ${l.k} exists`);
    const parts = l.t === 'line' ? [shape] : (Array.isArray(shape[0][0]) ? shape : [shape]);
    for (const part of parts) {
      assert.ok(part.length >= (l.t === 'line' ? 2 : 3), `${y}: ${l.k} has enough points`);
      for (const [lat, lon] of part) assert.ok(lat >= -10 && lat <= 30 && lon >= 95 && lon <= 120, `${y}: ${l.k} point ${lat},${lon}`);
    }
  }
}

const place = {
  hanoi: [21.03, 105.85], hue: [16.46, 107.59], danang: [16.05, 108.2], quyNhon: [13.77, 109.22], nhaTrang: [12.24, 109.19],
  phanRang: [11.57, 108.99], phanThiet: [10.93, 108.1], bienHoa: [10.95, 106.82], saigon: [10.78, 106.7], vinhLong: [10.25, 105.97],
  canTho: [10.03, 105.78], chauDoc: [10.7, 105.12], haTien: [10.38, 104.49], tayNinh: [11.31, 106.1],
  pleiku: [13.98, 108.0], kontum: [14.35, 108.0], buonMaThuot: [12.67, 108.04], daLat: [11.94, 108.44],
  thanhHoa: [19.81, 105.77], ninhBinh: [20.25, 105.97], vinh: [18.67, 105.68], vungTau: [10.35, 107.08], dongHoi: [17.47, 106.6],
};
for (const p of Object.values(place)) assert.ok(inside(p, M), `${p} lies inside today's outline`);
const expect = (year, name, keys) => assert.deepStrictEqual(layerHolding(year, place[name]), keys, `${year}: ${name}`);

// Lê sơ after 1471 reaches Quy Nhơn but not the Central Highlands.
expect(1500, 'quyNhon', ['realm1471']);
for (const hl of ['pleiku', 'kontum', 'buonMaThuot', 'daLat']) {
  for (const y of [1500, 1620, 1700, 1760, 1780, 1795, 1850]) expect(y, hl, []);
}
// Đàng Trong: Đồng Hới is south of the Gianh; Phan Rang joins after 1653, Gia Định in 1698, the delta by 1757.
expect(1620, 'dongHoi', ['nguyen1611']);
expect(1660, 'nhaTrang', ['nguyen1653']);
expect(1660, 'phanRang', []);
expect(1700, 'phanThiet', ['nguyen1698']);
expect(1700, 'saigon', ['nguyen1698']);
expect(1700, 'bienHoa', ['nguyen1698']);
expect(1700, 'vinhLong', ['frontier1698']);
expect(1700, 'chauDoc', []);
expect(1720, 'haTien', ['haTien1708']);
expect(1760, 'chauDoc', ['nguyen1757']);
expect(1760, 'canTho', ['nguyen1757']);
expect(1760, 'tayNinh', []);
// Tây Sơn years: Lê–Trịnh hold Huế until 1786; Nguyễn Ánh holds Gia Định from 1788, Nha Trang from 1793.
expect(1780, 'hue', ['leTrinh1775']);
expect(1780, 'danang', ['taySon1778']);
expect(1780, 'saigon', ['giaDinh']);
expect(1787, 'hanoi', ['taySon1786']);
expect(1790, 'saigon', ['nguyen1788']);
expect(1790, 'nhaTrang', ['taySon1786']);
expect(1795, 'nhaTrang', ['nguyen1793']);
expect(1795, 'quyNhon', ['taySon1793']);
expect(1800, 'quyNhon', ['nguyen1799']);
expect(1801, 'hue', ['nguyen1801']);
expect(1801, 'hanoi', ['taySon1801']);
// Đại Nam reaches Tây Ninh and Hà Tiên.
expect(1850, 'tayNinh', ['daiNam']);
expect(1850, 'haTien', ['daiNam']);
// French period: Thanh Hóa and the highlands are Trung Kỳ, Tây Ninh and Vũng Tàu are Nam Kỳ.
expect(1900, 'ninhBinh', ['tonkin']);
expect(1900, 'thanhHoa', ['annamColonial']);
expect(1900, 'vinh', ['annamColonial']);
expect(1900, 'daLat', ['annamColonial']);
expect(1900, 'phanThiet', ['annamColonial']);
expect(1900, 'tayNinh', ['cochinchina']);
expect(1900, 'vungTau', ['cochinchina']);
expect(1900, 'saigon', ['cochinchina']);
// Neighbouring layers of one year never overlap at these places.
for (const y of [1600, 1700, 1720, 1760, 1780, 1787, 1790, 1795, 1800, 1801, 1900]) {
  for (const p of Object.values(place)) assert.ok(layerHolding(y, p).filter(k => k !== 'frontier1698' && k !== 'haTien1708').length <= 1, `${y}: ${p} is in one area only`);
}
console.log('territories: ok');
