"use strict";
// Використання: node puzzle.js [шлях_до_файлу]   (за замовчуванням source.txt)
const fs = require("fs");
const path = require("path");

const file = process.argv[2] || path.join(__dirname, "source.txt");
const frags = fs
  .readFileSync(file, "utf8")
  .split(/\s+/)
  .map((s) => s.trim())
  .filter(Boolean);

for (const f of frags) {
  if (!/^\d{2,}$/.test(f)) throw new Error(`Некоректний фрагмент: "${f}"`);
}

const n = frags.length;
const head = frags.map((f) => f.slice(0, 2));
const tail = frags.map((f) => f.slice(-2));
const weight = frags.map((f) => f.length - 2); // внесок при приєднанні (перекриття 2 цифри)

// граф: вершина = 2 цифри, ребро = фрагмент (head -> tail)
const out = new Map();
frags.forEach((_, i) => {
  if (!out.has(head[i])) out.set(head[i], []);
  out.get(head[i]).push(i);
});

const used = new Array(n).fill(false);
let bestLen = -1,
  bestPath = [];
const cur = [];

// Верхня межа: сума ваг усіх ще невикористаних фрагментів, досяжних з поточної вершини
function reachableWeight(start) {
  const seenNode = new Set([start]);
  const stack = [start];
  let w = 0;
  const seenEdge = new Set();
  while (stack.length) {
    const v = stack.pop();
    for (const e of out.get(v) || []) {
      if (used[e] || seenEdge.has(e)) continue;
      seenEdge.add(e);
      w += weight[e];
      if (!seenNode.has(tail[e])) {
        seenNode.add(tail[e]);
        stack.push(tail[e]);
      }
    }
  }
  return w;
}

function dfs(node, total) {
  if (total > bestLen) {
    bestLen = total;
    bestPath = cur.slice();
  }
  if (total + reachableWeight(node) <= bestLen) return;
  for (const e of out.get(node) || []) {
    if (used[e]) continue;
    used[e] = true;
    cur.push(e);
    dfs(tail[e], total + weight[e]);
    cur.pop();
    used[e] = false;
  }
}

console.time("час");
for (let i = 0; i < n; i++) {
  used[i] = true;
  cur.push(i);
  dfs(tail[i], frags[i].length);
  cur.pop();
  used[i] = false;
}
console.timeEnd("час");

let result = frags[bestPath[0]];
for (let k = 1; k < bestPath.length; k++) result += frags[bestPath[k]].slice(2);

console.log("Фрагментів у файлі :", n);
console.log("Використано        :", bestPath.length);
console.log("Довжина відповіді  :", result.length);
console.log("Ланцюжок           :", bestPath.map((i) => frags[i]).join(" -> "));
console.log("ВІДПОВІДЬ          :", result);

fs.writeFileSync(path.join(__dirname, "answer.txt"), result);
console.log("Збережено в answer.txt");
