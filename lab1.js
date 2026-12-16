// 1.1. Паспорт страницы (BOM)

console.log(
  "1.1.A.1:",
  "href:", location.href,
  "| файл:", location.pathname.split("/").pop(),
  "| язык:", navigator.language,
  "| ширина:", window.innerWidth,
  "| высота:", window.innerHeight,
  "| online:", navigator.onLine
);

let userName = prompt("Как вас зовут?");
console.log("1.1.A.2:", userName === null ? "Аноним" : "Привет, " + userName);

setTimeout(function () {
  location.hash = "my";
  setTimeout(function () {
    location.hash = "catalog";
  }, 3000);
}, 3000);


// 1.2. Карта страницы (дерево)

let navEl = document.querySelector("nav");
console.log("1.2.A.1: nav.childNodes =", navEl.childNodes.length,
            "| nav.children =", navEl.children.length);

let myList = document.querySelector("#my-list");
let mySec  = document.querySelector("#my");
let mainEl = document.querySelector("main");

console.log("1.2.A.2 #my-list: childNodes =", myList.childNodes.length,
            "| children =", myList.children.length);
console.log("1.2.A.2 #my: childNodes =", mySec.childNodes.length,
            "| children =", mySec.children.length);
console.log("1.2.A.2 main: childNodes =", mainEl.childNodes.length,
            "| children =", mainEl.children.length);

console.log("1.2.A.3: nodeType #my-list =", myList.nodeType);
let first = myList.firstElementChild;
let last  = myList.lastElementChild;
if (first) console.log("1.2.A.3: первый потомок nodeType =", first.nodeType);
if (last)  console.log("1.2.A.3: последний потомок nodeType =", last.nodeType);

function countNodes(node) {
  let res = { 1: 0, 2: 0, 3: 0 };
  if (res[node.nodeType] !== undefined) res[node.nodeType]++;
  for (let i = 0; i < node.childNodes.length; i++) {
    let sub = countNodes(node.childNodes[i]);
    res[1] += sub[1]; res[2] += sub[2]; res[3] += sub[3];
  }
  return res;
}
console.log("1.2.B: узлы документа =", countNodes(document.documentElement));


// 1.3. Навигация по таблице

const table = document.getElementById("books");

let headers = [];
for (let i = 0; i < table.tHead.rows[0].cells.length; i++) {
  headers.push(table.tHead.rows[0].cells[i].textContent.trim());
}
console.log("1.3.A.1:", headers);

let tbody = table.tBodies[0];
console.log("1.3.A.2:", tbody.rows[2].cells[1].textContent.trim());

for (let i = 0; i < tbody.rows.length; i++) {
  let r = tbody.rows[i];
  console.log("1.3.A.3:", r.cells[0].textContent.trim(),
              "—", r.cells[2].textContent.trim());
}

let lastRow = tbody.lastElementChild;
console.log("1.3.A.4:", lastRow.cells[0].textContent.trim());

let cur = tbody.firstElementChild;
while (cur) {
  console.log("1.3.A.5 data-id:", cur.dataset.id);
  cur = cur.nextElementSibling;
}


// 1.4. Поиск селекторами: десять запросов

let allTitles = Array.from(document.querySelectorAll("#books tbody tr.book td:nth-child(1)"))
  .map(td => td.textContent.trim());
console.log("1.4.1:", allTitles);

let availableCount = document.querySelectorAll("#books tbody tr.book[data-available='true']").length;
console.log("1.4.2:", availableCount);

let issuedTitles = Array.from(
  document.querySelectorAll("#books tbody tr.book[data-available='false'] td:nth-child(1)")
).map(td => td.textContent.trim());
console.log("1.4.3:", issuedTitles);

let fantasy = Array.from(
  document.querySelectorAll("#books tbody tr.book[data-genre='Фантастика']")
);
console.log("1.4.4:", fantasy.map(tr => tr.cells[0].textContent.trim()));

let bulgakov = Array.from(document.querySelectorAll("#books tbody tr.book"))
  .filter(tr => tr.cells[1].textContent.includes("Булгаков"))
  .map(tr => tr.cells[0].textContent.trim());
console.log("1.4.5:", bulgakov);

let lastTr = document.querySelector("#books tbody tr:last-child");
console.log("1.4.6:", lastTr && lastTr.cells[0].textContent.trim());

let evenRows = document.querySelectorAll("#books tbody tr:nth-child(even)");
console.log("1.4.7:", evenRows.length, Array.from(evenRows).map(tr => tr.dataset.id));

let sortableTh = document.querySelectorAll("#books th[data-sort]");
console.log("1.4.8:", Array.from(sortableTh).map(th => th.textContent.trim()));

let anchorLinks = document.querySelectorAll("a[href^='#']");
console.log("1.4.9:", Array.from(anchorLinks).map(a => a.getAttribute("href")));

let requiredFields = document.querySelectorAll("#add-form [required]");
console.log("1.4.10:", Array.from(requiredFields).map(el => el.name || el.id));


// 1.5. Очистка таблицы

function clearTable1() {
  document.querySelector("#books tbody").innerHTML = "";
  console.log("1.5.1:", document.getElementsByClassName("book").length);
}

function clearTable2() {
  let tb = document.querySelector("#books tbody");
  while (tb.firstChild) tb.removeChild(tb.firstChild);
  console.log("1.5.2:", document.getElementsByClassName("book").length);
}