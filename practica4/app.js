let state = {
  query: "",
  genre: "",
  sortKey: null,
  sortDir: 1
};

function createRow(book) {
  let tr = document.createElement("tr");
  tr.className = "book";
  tr.dataset.id = book.id;
  tr.dataset.genre = book.genre;
  tr.dataset.available = book.available;

  let ratingText = book.rating ? "★".repeat(Math.round(book.rating)) : "";

  let html = `
    <td class="title">${book.title}</td>
    <td class="author">${book.author}</td>
    <td class="year">${book.year}</td>
    <td class="genre">${book.genre}</td>
    <td class="rating">${ratingText}</td>
    <td><button class="take" type="button" ${book.available ? "" : "disabled"}>${book.available ? "Взять" : "Выдана"}</button></td>
  `;
  tr.innerHTML = html;
  return tr;
}

function renderCatalog(list) {
  let tbody = document.querySelector("#books tbody");
  tbody.innerHTML = "";
  list.forEach(book => tbody.append(createRow(book)));
}

function refresh() {
  let list = library.find(state);
  renderCatalog(list);
}

// 4.2. Делегирование сортировки (один обработчик на thead)
document.querySelector("#books thead").addEventListener("click", function (e) {
  let th = e.target.closest("th[data-sort]");
  if (!th) return;
  let key = th.dataset.sort;
  if (state.sortKey === key) {
    state.sortDir = state.sortDir * -1;
  } else {
    state.sortKey = key;
    state.sortDir = 1;
  }
  refresh();
});

// 4.2. Делегирование кнопки «Взять» (один обработчик на tbody)
document.querySelector("#books tbody").addEventListener("click", function (e) {
  let btn = e.target.closest(".take");
  if (!btn) return;
  let tr = btn.closest("tr");
  let bookId = Number(tr.dataset.id);
  take(bookId);
});


function showMessage(text) {
  let auth = document.querySelector("#auth");
  let msg = document.querySelector("#auth-message");
  if (!msg) {
    msg = document.createElement("span");
    msg.id = "auth-message";
    auth.append(msg);
  }
  msg.textContent = text;
}

function renderAuth() {
  let authBlock = document.querySelector("#auth");
  let loginForm = document.querySelector("#login");

  if (library.currentUser) {
    authBlock.innerHTML = `Здравствуйте, ${library.currentUser.name}! <button id="logout-btn">Выйти</button>`;
    loginForm.classList.add("hidden");
    document.querySelector("#logout-btn").addEventListener("click", act);
  } else {
    authBlock.innerHTML = `Гость. <button id="login-btn">Войти</button>`;
    loginForm.classList.add("hidden");
    document.querySelector("#login-btn").addEventListener("click", function () {
      loginForm.classList.toggle("hidden");
    });
  }
}

function act() {
  try {
    library.logout();
    renderAuth();
    renderMyBooks();
    showMessage("");
  } catch (err) {
    showMessage(err.message);
  }
}

document.querySelector("#login-form").addEventListener("submit", function (e) {
  e.preventDefault();
  let form = e.target;
  let loginInput = form.querySelector('input[name="login"]').value;
  let passInput = form.querySelector('input[name="password"]').value;
  let errorBlock = document.querySelector("#login-error");
  try {
    library.login(loginInput, passInput);
    errorBlock.textContent = "";
    form.reset();
    renderAuth();
    renderMyBooks();
    showMessage("");
  } catch (err) {
    errorBlock.textContent = err.message;
  }
});

document.querySelector("#add-form").addEventListener("submit", function (e) {
  e.preventDefault();
  let form = e.target;
  let formData = Object.fromEntries(new FormData(form));
  let errorBlock = document.querySelector("#add-error");
  try {
    library.addBook(formData);
    errorBlock.textContent = "";
    form.reset();
    refresh();
  } catch (err) {
    errorBlock.textContent = err.message;
  }
});


function renderMyBooks() {
  let myBlock = document.querySelector("#my");
  let myList = document.querySelector("#my-list");
  myList.innerHTML = "";

  let oldHistory = document.querySelector("#history-container");
  if (oldHistory) oldHistory.remove();

  if (!library.currentUser) return;

  let active = library.getActiveLoans(library.currentUser.id);
  active.forEach(loan => {
    let book = library.books.find(b => b.id === loan.bookId);
    if (!book) return;
    let li = document.createElement("li");
    li.innerHTML = `${book.title} — взята ${loan.takenAt}
      <button class="return-btn" data-loan-id="${loan.id}">Вернуть</button>`;
    myList.append(li);
  });

  let historyLoans = library.getHistory(library.currentUser.id);
  if (historyLoans.length > 0) {
    let container = document.createElement("div");
    container.id = "history-container";
    container.innerHTML = "<h3>История</h3><ul id='history'></ul>";
    myBlock.append(container);

    let historyUl = container.querySelector("#history");
    historyLoans.forEach(loan => {
      let book = library.books.find(b => b.id === loan.bookId);
      if (!book) return;
      let ratingStars = loan.rating ? "★".repeat(loan.rating) : "Без оценки";
      let li = document.createElement("li");
      li.innerHTML = `${book.title} — ${ratingStars}
        <select class="rate-select" data-loan-id="${loan.id}">
          <option value="">Оценить</option>
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
          <option value="5">5</option>
        </select>`;
      historyUl.append(li);
    });
  }
}

document.querySelector("#my").addEventListener("click", function (e) {
  let btn = e.target.closest(".return-btn");
  if (!btn) return;
  let loanId = Number(btn.dataset.loanId);
  try {
    library.returnBook(loanId);
    renderMyBooks();
    refresh();
  } catch (err) {
    alert(err.message);
  }
});

document.querySelector("#my").addEventListener("change", function (e) {
  let select = e.target.closest(".rate-select");
  if (!select) return;
  let loanId = Number(select.dataset.loanId);
  let rating = Number(select.value);
  if (!rating) return;
  try {
    library.rateLoan(loanId, rating);
    renderMyBooks();
  } catch (err) {
    alert(err.message);
  }
});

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

// Инициализация
renderAuth();
refresh();
renderMyBooks();

$(function () {

  // Клик по кнопке .take — выдать/вернуть книгу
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

  // Клик по кнопке #login-btn — показать/скрыть форму входа
  $(document).on("click", "#login-btn", function () {
    $("#login").toggleClass("hidden");
  });

  // Отправка формы #login-form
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

  // Отправка формы #search-form — поиск по названию/автору и жанру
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

  //  Отправка формы #add-form — добавление книги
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

  // Клик по th[data-sort] — сортировка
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

  // Клик по ссылке-якорю a[href^="#"] — плавный скролл
  $(document).on("click", 'a[href^="#"]', function (e) {
    const target = $(this).attr("href");
    if (target === "#" || target.length < 2) return;
    const $target = $(target);
    if ($target.length) {
      e.preventDefault();
      $("html, body").animate({ scrollTop: $target.offset().top }, 400);
    }
  });

  // Клик по кнопке .btn-delete — удаление строки
  $(document).on("click", ".btn-delete", function () {
    const $row = $(this).closest("tr.book");
    const id = $row.data("id");
    $row.remove();
    console.log("6.1.8: удалена книга", id);
  });

  // Клик по кнопке .btn-details — показать информацию
  $(document).on("click", ".btn-details", function () {
    const $row = $(this).closest("tr.book");
    const title = $row.find(".title").text().trim();
    const author = $row.find(".author").text().trim();
    alert(title + " — " + author);
  });

  // Клик по элементу #my-list — удалить книгу из «Моих книг»
  $(document).on("click", "#my-list li", function () {
    $(this).remove();
  });

});

function getHeadersJQ() {
  return $("#books thead tr:first th").map(function () {
    return $(this).text().trim();
  }).get();
}
console.log("6.2.1:", getHeadersJQ());

function getThirdAuthorJQ() {
  return $("#books tbody tr.book").eq(2).find(".author").text().trim();
}
console.log("6.2.2:", getThirdAuthorJQ());

function printTitleYearJQ() {
  $("#books tbody tr.book").each(function () {
    const $row = $(this);
    console.log($row.find(".title").text().trim(), "—", $row.find(".year").text().trim());
  });
}
printTitleYearJQ();

function getLastTitleJQ() {
  return $("#books tbody tr.book:last .title").text().trim();
}
console.log("6.2.4:", getLastTitleJQ());

function printIdsJQ() {
  $("#books tbody tr.book").each(function () {
    console.log("6.2.5 data-id:", $(this).data("id"));
  });
}
printIdsJQ();

function allTitlesJQ() {
  return $("#books tbody tr.book .title").map(function () {
    return $(this).text().trim();
  }).get();
}
console.log("6.2.6.1:", allTitlesJQ());

function availableCountJQ() {
  return $('#books tbody tr.book[data-available="true"]').length;
}
console.log("6.2.6.2:", availableCountJQ());

function issuedTitlesJQ() {
  return $('#books tbody tr.book[data-available="false"] .title').map(function () {
    return $(this).text().trim();
  }).get();
}
console.log("6.2.6.3:", issuedTitlesJQ());

function fantasyJQ() {
  return $('#books tbody tr.book[data-genre="Фантастика"] .title').map(function () {
    return $(this).text().trim();
  }).get();
}
console.log("6.2.6.4:", fantasyJQ());

function bulgakovJQ() {
  return $("#books tbody tr.book").filter(function () {
    return $(this).find(".author").text().includes("Булгаков");
  }).find(".title").map(function () {
    return $(this).text().trim();
  }).get();
}
console.log("6.2.6.5:", bulgakovJQ());

function lastRowJQ() {
  return $("#books tbody tr:last-child .title").text().trim();
}
console.log("6.2.6.6:", lastRowJQ());

function evenIdsJQ() {
  return $("#books tbody tr:nth-child(even)").map(function () {
    return $(this).data("id");
  }).get();
}
console.log("6.2.6.7:", evenIdsJQ());

function sortableHeadersJQ() {
  return $("#books th[data-sort]").map(function () {
    return $(this).text().trim();
  }).get();
}
console.log("6.2.6.8:", sortableHeadersJQ());

function anchorHrefsJQ() {
  return $('a[href^="#"]').map(function () {
    return $(this).attr("href");
  }).get();
}
console.log("6.2.6.9:", anchorHrefsJQ());

function requiredFieldsJQ() {
  return $("#add-form [required]").map(function () {
    return this.name || this.id;
  }).get();
}
console.log("6.2.6.10:", requiredFieldsJQ());

function clearTableJQ1() {
  $("#books tbody").html("");
  console.log("6.2.7.1 book rows:", $(".book").length);
}
function clearTableJQ2() {
  $("#books tbody").empty();
  console.log("6.2.7.2 book rows:", $(".book").length);
}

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

function renderCatalogJQ(list) {
  const $tbody = $("#books tbody");
  $tbody.empty();
  list.forEach(book => $tbody.append(createRowJQ(book)));
}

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