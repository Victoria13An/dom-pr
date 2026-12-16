let state = {
  query: "",
  genre: "",
  sortKey: null,
  sortDir: 1
};

function refresh() {
  let list = library.find(state);
  renderCatalog(list);
}

function createRow(book) {
  let tr = document.createElement("tr");
  tr.className = "book";
  tr.dataset.id = book.id;
  tr.dataset.genre = book.genre;
  tr.dataset.available = book.available;

  let html = `
    <td class="title">${book.title}</td>
    <td class="author">${book.author}</td>
    <td class="year">${book.year}</td>
    <td class="genre">${book.genre}</td>
    <td class="rating">${book.rating}</td>
    <td><button class="take" type="button" ${book.available ? "" : "disabled"}>${book.available ? "Взять" : "Выдана"}</button></td>
  `;
  tr.innerHTML = html;

  // 3.5. Подписка на кнопку «Взять»
  let btn = tr.querySelector(".take");
  btn.addEventListener("click", function () {
    take(book.id);
  });

  return tr;
}

function renderCatalog(list) {
  let tbody = document.querySelector("#books tbody");
  tbody.innerHTML = "";
  list.forEach(book => {
    tbody.append(createRow(book));
  });
}

// Подписки на элементы управления
let searchForm = document.querySelector("#search-form");
let searchInput = document.querySelector('input[name="q"]');
let genreSelect = document.querySelector('select[name="genre"]');

searchInput.addEventListener("input", function (e) {
  state.query = e.target.value;
  refresh();
});

genreSelect.addEventListener("change", function (e) {
  state.genre = e.target.value;
  refresh();
});

searchForm.addEventListener("submit", function (e) {
  e.preventDefault();
});

document.querySelectorAll("th[data-sort]").forEach(th => {
  th.addEventListener("click", function () {
    let key = th.dataset.sort;
    if (state.sortKey === key) {
      state.sortDir = state.sortDir * -1;
    } else {
      state.sortKey = key;
      state.sortDir = 1;
    }
    refresh();
  });
});

// 3.5. Взять книгу
function take(bookId) {
  try {
    library.takeBook(bookId);
    alert("Книга успешно взята!");
    refresh();
    renderMyBooks();
  } catch (error) {
    alert(error.message);
  }
}

// 3.5. «Мои книги» через getActiveLoans
function renderMyBooks() {
  let myList = document.querySelector("#my-list");
  if (!myList) return;

  myList.innerHTML = "";

  if (!library.currentUser) return;

  let activeLoans = library.getActiveLoans(library.currentUser.id);

  if (activeLoans.length === 0) {
    let li = document.createElement("li");
    li.textContent = "Нет активных книг";
    myList.append(li);
    return;
  }

  activeLoans.forEach(loan => {
    let book = library.books.find(b => b.id === loan.bookId);
    if (book) {
      let li = document.createElement("li");
      li.textContent = book.title + " — взята " + loan.takenAt;
      myList.append(li);
    }
  });
}

// Пока нет входа — ставим первого пользователя
library.currentUser = users[0];
document.querySelector("#auth").textContent = "Здравствуйте, " + library.currentUser.name + "!";

// Запуск
refresh();
renderMyBooks();


$(function () {

  // 6.1.1. Клик по кнопке .take — выдать/вернуть книгу
  $(document).on("click", ".take", function () {
    const $row = $(this).closest("tr.book");
    const id = $row.data("id");
    const available = $row.data("available") === true;
    $row.data("available", !available)
        .attr("data-available", String(!available));
    $(this).prop("disabled", available)
           .text(available ? "Выдана" : "Взять");
    console.log("6.1.1: книга", id, "теперь", !available ? "доступна" : "выдана");
  });

  // 6.1.2. Клик по кнопке #login-btn — показать/скрыть форму входа
  $(document).on("click", "#login-btn", function () {
    $("#login").toggleClass("hidden");
  });

  // 6.1.3. Отправка формы #login-form
  $(document).on("submit", "#login-form", function (e) {
    e.preventDefault();
    const login = $(this).find('[name="login"]').val();
    const password = $(this).find('[name="password"]').val();
    const user = users.find(u => u.login === login && u.password === password);
    const $err = $("#login-error");
    if (user) {
      $("#auth").text("Здравствуйте, " + user.name + "!");
      $("#login").addClass("hidden");
      $err.text("");
    } else {
      $err.text("Неверный логин или пароль");
    }
  });

  // 6.1.4. Отправка формы #search-form — поиск по названию/автору и жанру
  $(document).on("submit", "#search-form", function (e) {
    e.preventDefault();
    const q = $(this).find('[name="q"]').val().toLowerCase().trim();
    const genre = $(this).find('[name="genre"]').val();
    $("#books tbody tr.book").each(function () {
      const $row = $(this);
      const title = $row.find(".title").text().toLowerCase();
      const author = $row.find(".author").text().toLowerCase();
      const g = $row.data("genre");
      const match = (!q || title.includes(q) || author.includes(q)) && (!genre || g === genre);
      $row.toggle(match);
    });
  });

  // 6.1.5. Отправка формы #add-form — добавление книги
  $(document).on("submit", "#add-form", function (e) {
    e.preventDefault();
    const $form = $(this);
    const title = $form.find('[name="title"]').val().trim();
    const author = $form.find('[name="author"]').val().trim();
    const year = Number($form.find('[name="year"]').val());
    const genre = $form.find('[name="genre"]').val();
    const available = $form.find('[name="available"]').prop("checked");
    const $err = $("#add-error");
    if (!title || !author || !genre) {
      $err.text("Заполните обязательные поля");
      return;
    }
    const newId = Math.max(0, ...$("#books tbody tr.book").map(function () {
      return Number($(this).data("id"));
    }).get()) + 1;
    const book = { id: newId, title, author, year, genre, available, rating: 0 };
    $("#books tbody").append(createRowJQ(book));
    $form[0].reset();
    $err.text("");
  });

  // 6.1.6. Клик по th[data-sort] — сортировка
  $(document).on("click", "th[data-sort]", function () {
    const field = $(this).data("sort");
    const $tbody = $("#books tbody");
    const $rows = $tbody.find("tr.book").get();
    const idx = { title: 0, author: 1, year: 2, genre: 3, rating: 4 }[field];
    const asc = !$(this).data("asc");
    $(this).data("asc", asc);
    $rows.sort(function (a, b) {
      const av = $(a).find("td").eq(idx).text().trim();
      const bv = $(b).find("td").eq(idx).text().trim();
      if (field === "year" || field === "rating") {
        return asc ? Number(av) - Number(bv) : Number(bv) - Number(av);
      }
      return asc ? av.localeCompare(bv, "ru") : bv.localeCompare(av, "ru");
    });
    $tbody.append($rows);
    console.log("6.1.6: сортировка по", field, asc ? "↑" : "↓");
  });

  // 6.1.7. Клик по ссылке-якорю a[href^="#"] — плавный скролл
  $(document).on("click", 'a[href^="#"]', function (e) {
    const target = $(this).attr("href");
    if (target === "#" || target.length < 2) return;
    const $target = $(target);
    if ($target.length) {
      e.preventDefault();
      $("html, body").animate({ scrollTop: $target.offset().top }, 400);
    }
  });

  // 6.1.8. Клик по кнопке .btn-delete — удаление строки
  $(document).on("click", ".btn-delete", function () {
    const $row = $(this).closest("tr.book");
    const id = $row.data("id");
    $row.remove();
    console.log("6.1.8: удалена книга", id);
  });

  // 6.1.9. Клик по кнопке .btn-details — показать информацию
  $(document).on("click", ".btn-details", function () {
    const $row = $(this).closest("tr.book");
    const title = $row.find(".title").text().trim();
    const author = $row.find(".author").text().trim();
    alert(title + " — " + author);
  });

  // 6.1.10. Клик по элементу #my-list — удалить книгу из «Моих книг»
  $(document).on("click", "#my-list li", function () {
    $(this).remove();
  });

});

// 6.2.1. Заголовки колонок
function getHeadersJQ() {
  return $("#books thead tr:first th").map(function () {
    return $(this).text().trim();
  }).get();
}
console.log("6.2.1:", getHeadersJQ());

// 6.2.2. Автор третьей книги
function getThirdAuthorJQ() {
  return $("#books tbody tr.book").eq(2).find(".author").text().trim();
}
console.log("6.2.2:", getThirdAuthorJQ());

// 6.2.3. «название — год» по всем строкам
function printTitleYearJQ() {
  $("#books tbody tr.book").each(function () {
    const $row = $(this);
    console.log($row.find(".title").text().trim(), "—", $row.find(".year").text().trim());
  });
}
printTitleYearJQ();

// 6.2.4. Название последней книги
function getLastTitleJQ() {
  return $("#books tbody tr.book:last .title").text().trim();
}
console.log("6.2.4:", getLastTitleJQ());

// 6.2.5. Обход строк
function printIdsJQ() {
  $("#books tbody tr.book").each(function () {
    console.log("6.2.5 data-id:", $(this).data("id"));
  });
}
printIdsJQ();

// 6.2.6. Десять селекторов

// 1) Все названия книг
function allTitlesJQ() {
  return $("#books tbody tr.book .title").map(function () {
    return $(this).text().trim();
  }).get();
}
console.log("6.2.6.1:", allTitlesJQ());

// 2) Количество доступных книг
function availableCountJQ() {
  return $('#books tbody tr.book[data-available="true"]').length;
}
console.log("6.2.6.2:", availableCountJQ());

// 3) Названия выданных книг
function issuedTitlesJQ() {
  return $('#books tbody tr.book[data-available="false"] .title').map(function () {
    return $(this).text().trim();
  }).get();
}
console.log("6.2.6.3:", issuedTitlesJQ());

// 4) Все книги жанра «Фантастика»
function fantasyJQ() {
  return $('#books tbody tr.book[data-genre="Фантастика"] .title').map(function () {
    return $(this).text().trim();
  }).get();
}
console.log("6.2.6.4:", fantasyJQ());

// 5) Книги Булгакова
function bulgakovJQ() {
  return $("#books tbody tr.book").filter(function () {
    return $(this).find(".author").text().includes("Булгаков");
  }).find(".title").map(function () {
    return $(this).text().trim();
  }).get();
}
console.log("6.2.6.5:", bulgakovJQ());

// 6) Последняя строка
function lastRowJQ() {
  return $("#books tbody tr:last-child .title").text().trim();
}
console.log("6.2.6.6:", lastRowJQ());

// 7) Чётные строки
function evenIdsJQ() {
  return $("#books tbody tr:nth-child(even)").map(function () {
    return $(this).data("id");
  }).get();
}
console.log("6.2.6.7:", evenIdsJQ());

// 8) Заголовки th[data-sort]
function sortableHeadersJQ() {
  return $("#books th[data-sort]").map(function () {
    return $(this).text().trim();
  }).get();
}
console.log("6.2.6.8:", sortableHeadersJQ());

// 9) Ссылки на якорь
function anchorHrefsJQ() {
  return $('a[href^="#"]').map(function () {
    return $(this).attr("href");
  }).get();
}
console.log("6.2.6.9:", anchorHrefsJQ());

// 10) Обязательные поля формы
function requiredFieldsJQ() {
  return $("#add-form [required]").map(function () {
    return this.name || this.id;
  }).get();
}
console.log("6.2.6.10:", requiredFieldsJQ());

// Очистка таблицы
function clearTableJQ1() {
  $("#books tbody").html("");
  console.log("6.2.7.1 book rows:", $(".book").length);
}
function clearTableJQ2() {
  $("#books tbody").empty();
  console.log("6.2.7.2 book rows:", $(".book").length);
}

// scout.js на jQuery
function getBookRowsJQ() {
  return $("#books tbody tr.book");
}

function getRowBookByIdJQ(id) {
  return $('#books tbody tr.book[data-id="' + id + '"]');
}

function getAvailableTitlesJQ() {
  return $('#books tbody tr.book[data-available="true"] .title').map(function () {
    return $(this).text().trim();
  }).get();
}

function findByAuthorJQ(text) {
  const q = text.toLowerCase();
  return $("#books tbody tr.book").filter(function () {
    return $(this).find(".author").text().toLowerCase().includes(q);
  }).find(".title").map(function () {
    return $(this).text().trim();
  }).get();
}

function getRowFromButtonJQ(btn) {
  return $(btn).closest("tr");
}

function readBooksJQ() {
  return $("#books tbody tr.book").map(function () {
    const $row = $(this);
    return {
      id: Number($row.data("id")),
      title: $row.find(".title").text().trim(),
      author: $row.find(".author").text().trim(),
      year: Number($row.find(".year").text().trim()),
      genre: $row.find(".genre").text().trim(),
      rating: Number($row.find(".rating").text().trim()),
      available: $row.data("available") === true
    };
  }).get();
}
console.log("6.2.8 readBooks:", readBooksJQ());

function getMyBookIdsJQ() {
  return $("#my-list li").map(function () {
    return Number($(this).data("book-id"));
  }).get();
}
console.log("6.2.9 getMyBookIds:", getMyBookIdsJQ());

// createRow на jQuery
function createRowJQ(book) {
  const $tr = $('<tr class="book">')
    .attr("data-id", book.id)
    .attr("data-genre", book.genre)
    .attr("data-available", book.available)
    .append($('<td class="title">').text(book.title))
    .append($('<td class="author">').text(book.author))
    .append($('<td class="year">').text(book.year))
    .append($('<td class="genre">').text(book.genre))
    .append($('<td class="rating">').text(book.rating))
    .append($("<td>").append(
      $('<button class="take" type="button">')
        .text(book.available ? "Взять" : "Выдана")
        .prop("disabled", !book.available)
    ));
  return $tr;
}

// renderCatalog на jQuery
function renderCatalogJQ(list) {
  const $tbody = $("#books tbody");
  $tbody.empty();
  list.forEach(book => $tbody.append(createRowJQ(book)));
}

// renderMyBooks на jQuery
function renderMyBooksJQ(userId) {
  const $myList = $("#my-list");
  $myList.empty();
  const userLoans = loans.filter(loan => loan.userId === userId && loan.returnedAt === null);
  if (userLoans.length === 0) {
    $myList.append($("<li>").text("Нет активных книг"));
    return;
  }
  userLoans.forEach(loan => {
    const book = books.find(b => b.id === loan.bookId);
    if (book) {
      $myList.append($("<li>").text(book.title + " — взята " + loan.takenAt));
    }
  });
}