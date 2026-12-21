const fs = require("fs");
const frags = fs
  .readFileSync("source.txt", "utf8")
  .split(/\s+/)
  .filter(Boolean);

// 1. Словник: перші 2 цифри -> номери фрагментів, що з них починаються
//    Наприклад: "94" -> [0, 40]
const startsWith = {};
frags.forEach((f, i) => {
  const key = f.slice(0, 2);
  if (!startsWith[key]) startsWith[key] = [];
  startsWith[key].push(i);
});

const used = frags.map(() => false); // які фрагменти вже взяті
let best = ""; // найдовша відповідь на цей момент

// 2. Оптимістична оцінка: скільки цифр МАКСИМУМ ще можна додати,
//    якщо ми зараз стоїмо на кінці "end".
//    Йдемо по всіх вільних фрагментах, до яких можна дістатися, і сумуємо їх внесок.
function maxExtra(end) {
  const visited = new Set([end]); // вже відвідані пари цифр
  const toVisit = [end]; // що ще треба обійти
  const counted = new Set(); // фрагменти, які вже порахували
  let extra = 0;

  while (toVisit.length) {
    const key = toVisit.pop();
    for (const i of startsWith[key] || []) {
      if (used[i] || counted.has(i)) continue;
      counted.add(i);
      extra += frags[i].length - 2; // фрагмент додає на 2 цифри менше
      const next = frags[i].slice(-2);
      if (!visited.has(next)) {
        visited.add(next);
        toVisit.push(next);
      }
    }
  }
  return extra;
}

// 3. Рекурсивний пошук
function build(current) {
  if (current.length > best.length) best = current;

  const end = current.slice(-2);

  // ВІДСІКАННЯ: навіть якщо взяти все можливе, рекорд не побити - не йдемо далі
  if (current.length + maxExtra(end) <= best.length) return;

  for (const i of startsWith[end] || []) {
    if (used[i]) continue;
    used[i] = true;
    build(current + frags[i].slice(2));
    used[i] = false; // відкат
  }
}

// 4. Пробуємо кожен фрагмент як початок
for (let i = 0; i < frags.length; i++) {
  used[i] = true;
  build(frags[i]);
  used[i] = false;
}

console.log("Довжина:", best.length);
console.log("Відповідь:", best);
fs.writeFileSync("solution-answer.txt", best);
