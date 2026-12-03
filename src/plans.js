// Fictional demo floor plans (feet). Every room is an axis-aligned rectangle; rooms tile with shared walls.
const R = (id, name, type, x, y, w, h) => ({ id, name, type, x, y, w, h });
export const OUTDOOR_TYPES = ['garage', 'outdoor'];
export const isLiving = (r) => !OUTDOOR_TYPES.includes(r.type);
export const roomArea = (r) => r.w * r.h;

// doors: [x, y, dir('h'|'v'), len, kind('door'|'open'|'slide'|'garage'), swingSide(1|-1)]
// windows: [x, y, dir, len]   fixtures: [kind, x, y, w, h]
export const TEMPLATES = {
  palmetto: {
    key: 'palmetto', label: 'Single-family home', beds: 3, baths: 2,
    floors: [{
      name: 'Main Level',
      rooms: [
        R('bed1', 'Primary Bedroom', 'bed', 0, 0, 16, 13), R('bath1', 'Primary Bath', 'bath', 16, 0, 10, 8),
        R('closet', 'Walk-in Closet', 'closet', 16, 8, 10, 5), R('bed2', 'Bedroom 2', 'bed', 26, 0, 13, 13),
        R('bed3', 'Bedroom 3', 'bed', 39, 0, 11, 13), R('laundry', 'Laundry', 'laundry', 0, 13, 7, 5),
        R('hall', 'Hallway', 'hall', 7, 13, 37, 5), R('bath2', 'Bath 2', 'bath', 44, 13, 6, 5),
        R('living', 'Living Room', 'living', 0, 18, 20, 20), R('kitchen', 'Kitchen', 'kitchen', 20, 18, 16, 11),
        R('dining', 'Dining', 'dining', 20, 29, 16, 9), R('family', 'Family Room', 'family', 36, 18, 14, 20),
        R('garage', 'Garage', 'garage', 50, 18, 20, 20), R('lanai', 'Lanai', 'outdoor', 36, 38, 14, 8),
      ],
      doors: [
        [16, 3, 'v', 3, 'door', 1], [19, 8, 'h', 3, 'door', -1], [9, 13, 'h', 3, 'door', 1], [29, 13, 'h', 3, 'door', 1],
        [40, 13, 'h', 3, 'door', 1], [7, 14, 'v', 3, 'door', 1], [44, 14, 'v', 3, 'door', -1], [10, 18, 'h', 5, 'open'],
        [38, 18, 'h', 5, 'open'], [20, 22, 'v', 6, 'open'], [26, 29, 'h', 5, 'open'], [20, 32, 'v', 5, 'open'],
        [36, 21, 'v', 6, 'open'], [36, 32, 'v', 4, 'open'], [12, 38, 'h', 3, 'door', -1], [40, 38, 'h', 8, 'slide'],
        [50, 28, 'v', 3, 'door', 1], [54, 38, 'h', 16, 'garage'],
      ],
      windows: [
        [3, 0, 'h', 6], [0, 4, 'v', 5], [29, 0, 'h', 5], [41, 0, 'h', 5], [50, 4, 'v', 5], [19, 0, 'h', 3],
        [0, 24, 'v', 6], [6, 38, 'h', 5], [24, 38, 'h', 8],
      ],
      fixtures: [
        ['bed', 5, 2, 6.5, 7.5], ['bed', 29, 3.5, 6, 7], ['bed', 42, 3.5, 5.5, 6.5],
        ['sink', 16.4, 0.4, 3.6, 1.8], ['tub', 21, 0.3, 5, 2.6], ['toilet', 24, 5.8, 1.8, 2],
        ['counter', 16.4, 12.1, 9.2, 0.7],
        ['washer', 0.5, 13.5, 2.8, 2.8], ['washer', 3.6, 13.5, 2.8, 2.8],
        ['tub', 46.6, 13.3, 3.2, 3.2], ['toilet', 44.5, 16, 1.6, 1.8],
        ['sofa', 6, 25, 9, 3.2], ['counter', 20.3, 18.3, 15.4, 2], ['island', 24, 23, 8, 3],
        ['table', 24.5, 31.5, 7, 4], ['sofa', 40, 24, 8, 3.2], ['car', 56, 20, 8, 15],
      ],
    }],
  },
  coral: {
    key: 'coral', label: 'Townhome', beds: 2, baths: 2.5, extra: '+ loft',
    floors: [
      {
        name: 'Ground Floor',
        rooms: [
          R('living', 'Living Room', 'living', 0, 0, 22, 13), R('kitchen', 'Kitchen', 'kitchen', 0, 13, 13, 11),
          R('dining', 'Dining', 'dining', 13, 13, 9, 11), R('foyer', 'Foyer', 'foyer', 0, 24, 8, 5),
          R('powder', 'Powder Rm', 'powder', 8, 24, 6, 5), R('stairs', 'Stairs', 'stairs', 14, 24, 8, 5),
          R('garage', 'Garage', 'garage', 0, 29, 22, 15),
        ],
        doors: [
          [0, 26, 'v', 3, 'door', 1], [2, 24, 'h', 5, 'open'], [8, 26, 'v', 2.6, 'door', -1], [16, 24, 'h', 4, 'open'],
          [3, 29, 'h', 3, 'door', 1], [4, 13, 'h', 8, 'open'], [15, 13, 'h', 5, 'open'], [13, 16, 'v', 5, 'open'],
          [7, 0, 'h', 8, 'slide'], [4, 44, 'h', 14, 'garage'],
        ],
        windows: [[0, 4, 'v', 6], [22, 4, 'v', 6], [0, 16, 'v', 5], [22, 16, 'v', 5]],
        fixtures: [
          ['sofa', 6, 6, 9, 3.2], ['island', 4, 16.5, 6, 3], ['counter', 2.5, 22, 10, 2], ['table', 14.5, 16.5, 6, 4],
          ['toilet', 11.5, 26.2, 1.8, 2.2], ['sink', 9, 24.3, 2, 1.6], ['stairs', 14.3, 24.3, 7.4, 4.4],
          ['car', 3, 31, 7, 12], ['car', 12, 31, 7, 12],
        ],
      },
      {
        name: 'Upper Floor',
        rooms: [
          R('bed1', 'Primary Bedroom', 'bed', 0, 0, 14, 13), R('bath1', 'Primary Bath', 'bath', 14, 0, 8, 8),
          R('closet', 'Closet', 'closet', 14, 8, 8, 5), R('hall', 'Hallway', 'hall', 0, 13, 22, 4),
          R('bed2', 'Bedroom 2', 'bed', 0, 17, 9, 12), R('bath2', 'Bath 2', 'bath', 9, 17, 5, 6),
          R('laundry', 'Laundry', 'laundry', 9, 23, 5, 6), R('loft', 'Loft', 'loft', 14, 17, 8, 7),
          R('stairs', 'Stairs', 'stairs', 14, 24, 8, 5),
        ],
        doors: [
          [6, 13, 'h', 3, 'door', 1], [14, 3, 'v', 3, 'door', 1], [16, 8, 'h', 3, 'door', -1], [4, 17, 'h', 3, 'door', 1],
          [10, 17, 'h', 3, 'door', 1], [14, 25, 'v', 3, 'door', 1], [16, 17, 'h', 5, 'open'], [16, 24, 'h', 4, 'open'],
        ],
        windows: [[4, 0, 'h', 6], [0, 4, 'v', 5], [17, 0, 'h', 3], [0, 21, 'v', 5], [3, 29, 'h', 4], [22, 19, 'v', 4]],
        fixtures: [
          ['bed', 4, 2, 6.5, 7.5], ['tub', 16.7, 0.3, 5, 2.6], ['toilet', 19.5, 5.8, 1.8, 2], ['sink', 14.4, 0.3, 2.2, 1.8],
          ['counter', 14.3, 12.1, 7.4, 0.7], ['bed', 3, 19.5, 5.5, 6.5], ['tub', 9.3, 20.6, 4.4, 2.2], ['sink', 9.4, 18.6, 1.6, 1.8],
          ['washer', 9.3, 26.2, 2.2, 2.6], ['washer', 11.7, 26.2, 2.2, 2.6], ['sofa', 15, 18.8, 6.5, 2.6],
          ['stairs', 14.3, 24.3, 7.4, 4.4],
        ],
      },
    ],
  },
  brickell: {
    key: 'brickell', label: 'Condo / apartment', beds: 2, baths: 2,
    floors: [{
      name: 'Unit',
      rooms: [
        R('bed1', 'Primary Bedroom', 'bed', 0, 0, 14, 12), R('bath1', 'Primary Bath', 'bath', 14, 0, 8, 8),
        R('closet', 'Closet', 'closet', 14, 8, 8, 4), R('bed2', 'Bedroom 2', 'bed', 22, 0, 14, 12),
        R('hall', 'Hallway', 'hall', 0, 12, 28, 4), R('bath2', 'Bath 2', 'bath', 28, 12, 8, 4),
        R('living', 'Living Room', 'living', 0, 16, 18, 16), R('kitchen', 'Kitchen', 'kitchen', 18, 16, 18, 8),
        R('dining', 'Dining', 'dining', 18, 24, 18, 8), R('balcony', 'Balcony', 'outdoor', 0, 32, 18, 6),
      ],
      doors: [
        [5, 12, 'h', 3, 'door', 1], [14, 3, 'v', 3, 'door', 1], [16, 8, 'h', 3, 'door', -1], [24, 12, 'h', 3, 'door', 1],
        [28, 13.2, 'v', 2.6, 'door', -1], [6, 16, 'h', 5, 'open'], [18, 18, 'v', 5, 'open'], [24, 24, 'h', 5, 'open'],
        [18, 27, 'v', 4, 'open'], [0, 20, 'v', 3, 'door', 1], [6, 32, 'h', 8, 'slide'],
      ],
      windows: [[4, 0, 'h', 6], [0, 4, 'v', 4], [16, 0, 'h', 3], [26, 0, 'h', 6], [36, 3, 'v', 5], [36, 26, 'v', 5], [36, 18, 'v', 4], [0, 26, 'v', 5]],
      fixtures: [
        ['bed', 5, 2.5, 6.5, 7.5], ['sink', 14.5, 0.3, 2.3, 1.8], ['tub', 17, 0.3, 5, 2.6], ['toilet', 19.5, 5.8, 1.8, 2],
        ['counter', 14.3, 11.1, 7.4, 0.7], ['bed', 26, 3, 6.5, 7.5], ['tub', 33, 12.3, 2.7, 3.4], ['toilet', 30.2, 12.4, 1.8, 1.7],
        ['counter', 24.5, 16.3, 11.2, 2], ['island', 21, 20, 8, 2.6], ['table', 24, 26, 7, 4.4], ['sofa', 5, 24, 9, 3.2],
        ['table', 12, 34.5, 3, 3],
      ],
    }],
  },
};

export const templateRooms = (tpl) => tpl.floors.flatMap((f, fi) => f.rooms.map((r) => ({ ...r, floor: fi })));
export const floorBounds = (rooms) => {
  const x1 = Math.min(...rooms.map((r) => r.x)), y1 = Math.min(...rooms.map((r) => r.y));
  const x2 = Math.max(...rooms.map((r) => r.x + r.w)), y2 = Math.max(...rooms.map((r) => r.y + r.h));
  return { x1, y1, x2, y2, w: x2 - x1, h: y2 - y1 };
};
export const areas = (tpl) => {
  const perFloor = tpl.floors.map((f) => ({
    name: f.name,
    living: f.rooms.filter(isLiving).reduce((s, r) => s + roomArea(r), 0),
    other: f.rooms.filter((r) => !isLiving(r)).reduce((s, r) => s + roomArea(r), 0),
  }));
  return {
    perFloor,
    living: perFloor.reduce((s, f) => s + f.living, 0),
    other: perFloor.reduce((s, f) => s + f.other, 0),
  };
};

// formatting
export const fmtFtIn = (ft) => {
  let f = Math.floor(ft + 1e-9), i = Math.round((ft - f) * 12);
  if (i === 12) { f += 1; i = 0; }
  return `${f}' ${i}"`;
};
export const fmtDim = (r, units) =>
  units === 'm' ? `${(r.w * 0.3048).toFixed(2)} × ${(r.h * 0.3048).toFixed(2)} m` : `${fmtFtIn(r.w)} × ${fmtFtIn(r.h)}`;
export const fmtArea = (sqft, units) =>
  units === 'm' ? `${(sqft * 0.092903).toFixed(1)} m²` : `${Math.round(sqft).toLocaleString()} sq ft`;

export const ROOM_LABEL_DEFAULT = {};
