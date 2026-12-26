// Read the same local tool definitions used by the extension. No browser APIs needed.
global.window = {};
require('../../extension/src/panel.js');
require('../../extension/src/vectors.js');
const { ICON, TOOLS, ADV, LAB, ACTIONS, LIBRARY } = window.MorphixPanel;
const { items, shape } = window.MorphixVectors;
const designs = items.map(({ id, name, group, search }, i) => ({
  name,
  group,
  search,
  svg: shape({ kind: id, fill: ['#4b62ff', '#643ce2', '#128269', '#ed6741'][i % 4], sw: 2 }, 72, 72),
}));
process.stdout.write(
  JSON.stringify({
    ICON,
    groups: { Editing: TOOLS, Advanced: ADV, Lab: LAB, Actions: ACTIONS, Library: LIBRARY },
    designs,
  })
);
