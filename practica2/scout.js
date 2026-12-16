function getBookRows() {
  return Array.from(document.querySelectorAll("#books tbody tr.book"));
}

function getRowByBookId(id) {
  return document.querySelector("#books tbody tr.book[data-id='" + id + "']");
}

function getAvailableTitles() {
  return getBookRows()
    .filter(tr => tr.dataset.available === "true")
    .map(tr => tr.cells[0].textContent.trim());
}

function findByAuthor(text) {
  let lower = text.toLowerCase();
  return getBookRows()
    .filter(tr => tr.cells[1].textContent.toLowerCase().includes(lower))
    .map(tr => tr.cells[0].textContent.trim());
}

function getRowFromButton(btn) {
  return btn.closest("tr");
}

function readBooks() {
  return getBookRows().map(tr => ({
    id: Number(tr.dataset.id),
    title: tr.cells[0].textContent.trim(),
    author: tr.cells[1].textContent.trim(),
    year: Number(tr.cells[2].textContent.trim()),
    genre: tr.dataset.genre || tr.cells[3].textContent.trim(),
    available: tr.dataset.available === "true",
    rating: parseFloat(tr.cells[5].textContent.trim()) || null
  }));
}