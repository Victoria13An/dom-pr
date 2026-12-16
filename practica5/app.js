let state = {
  query: "",
  genre: "",
  sortKey: null,
  sortDir: 1
};

function createRow(book) {
  let ratingText = book.rating ? "★".repeat(Math.round(book.rating)) : "";
  let $tr = $("<tr>")
    .addClass("book")
    .attr("data-id", book.id)
    .attr("data-genre", book.genre)
    .attr("data-available", String(book.available));

  $tr.html(`
    <td class="title">${book.title}</td>
    <td class="author">${book.author}</td>
    <td class="year">${book.year}</td>
    <td class="genre">${book.genre}</td>
    <td class="rating">${ratingText}</td>
    <td><button class="take" type="button" ${book.available ? "" : "disabled"}>${book.available ? "Взять" : "Выдана"}</button></td>
  `);
  return $tr;
}

function renderCatalog(list) {
  let $tbody = $("#books tbody").empty();
  let $fragment = $(document.createDocumentFragment());
  list.forEach(book => $fragment.append(createRow(book)));
  $tbody.append($fragment);
}

function refresh() {
  if (!library) return;
  let list = library.find(state);
  renderCatalog(list);
}

$("#books thead").on("click", "th[data-sort]", function () {
  let key = $(this).data("sort");
  if (state.sortKey === key) state.sortDir *= -1;
  else { state.sortKey = key; state.sortDir = 1; }
  refresh();
});

$("#books tbody").on("click", ".take", function () {
  let bookId = Number($(this).closest("tr").data("id"));
  take(bookId);
});

$('input[name="q"]').on("input", function () {
  state.query = $(this).val();
  refresh();
});

$('select[name="genre"]').on("change", function () {
  state.genre = $(this).val();
  refresh();
});

$("#search-form").on("submit", function (e) {
  e.preventDefault();
});

// 4.3. Вход и выход

function renderAuth() {
  let $authBlock = $("#auth");
  let $loginForm = $("#login");
  if (!library) return;

  if (library.currentUser) {
    $authBlock.html(
      `Здравствуйте, ${library.currentUser.name}! ` +
      `<button id="logout-btn" type="button">Выйти</button>`
    );
    $loginForm.addClass("hidden");

    $("#logout-btn").on("click", function () {
      library.logout();
      renderAuth();
      renderHistory();
      refresh();
    });
  } else {
    $authBlock.html(`Гость. <button id="login-btn" type="button">Войти</button>`);
    $loginForm.addClass("hidden");

    $("#login-btn").on("click", function () {
      $loginForm.toggleClass("hidden");
    });
  }
}

$("#login-form").on("submit", function (e) {
  e.preventDefault();
  let loginInput = $(this).find('input[name="login"]').val();
  let passInput = $(this).find('input[name="password"]').val();
  let $errorBlock = $("#login-error");

  try {
    library.login(loginInput, passInput);
    $errorBlock.text("");
    $(this)[0].reset();
    renderAuth();
    renderHistory();
    refresh();
  } catch (err) {
    $errorBlock.text(err.message);
  }
});

// 4.4. Добавление книги

$("#add-form").on("submit", function (e) {
  e.preventDefault();
  let formData = Object.fromEntries(new FormData(this));
  let $errorBlock = $("#add-error");

  try {
    library.addBook(formData);
    $errorBlock.text("");
    this.reset();
    refresh();
  } catch (err) {
    $errorBlock.text(err.message);
  }
});

// 4.5. История, возврат и оценка

function renderHistory() {
  let $myBlock = $("#my");
  let $myList = $("#my-list").empty();
  $("#history-container").remove();

  if (!library || !library.currentUser) return;

  let active = library.getActiveLoans(library.currentUser.id);
  if (active.length === 0) {
    $myList.append($("<li>").text("Нет активных книг"));
  } else {
    active.forEach(loan => {
      let book = library.books.find(b => b.id === loan.bookId);
      if (!book) return;
      let $li = $("<li>").html(
        `${book.title} — взята ${loan.takenAt} ` +
        `<button class="return-btn" type="button" data-loan-id="${loan.id}">Вернуть</button>`
      );
      $myList.append($li);
    });
  }

  let historyLoans = library.getHistory(library.currentUser.id);
  if (historyLoans.length > 0) {
    let $container = $("<div>")
      .attr("id", "history-container")
      .html("<h3>История</h3><ul id='history'></ul>");
    let $historyUl = $container.find("#history");

    historyLoans.forEach(loan => {
      let book = library.books.find(b => b.id === loan.bookId);
      if (!book) return;
      let ratingStars = loan.rating ? "★".repeat(loan.rating) : "Без оценки";
      let $li = $("<li>").html(
        `${book.title} — ${ratingStars} ` +
        `<select class="rate-select" data-loan-id="${loan.id}">
          <option value="">Оценить</option>
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
          <option value="5">5</option>
        </select>`
      );
      $historyUl.append($li);
    });

    $myBlock.append($container);
  }
}

$("#my").on("click", ".return-btn", function () {
  try {
    library.returnBook(Number($(this).data("loan-id")));
    renderHistory();
    refresh();
  } catch (err) {
    alert(err.message);
  }
});

$("#my").on("change", ".rate-select", function () {
  let rating = Number($(this).val());
  if (!rating) return;
  try {
    library.rateLoan(Number($(this).data("loan-id")), rating);
    renderHistory();
  } catch (err) {
    alert(err.message);
  }
});

function take(bookId) {
  try {
    library.takeBook(bookId);
    alert("Книга успешно взята!");
    refresh();
    renderHistory();
  } catch (err) {
    alert(err.message);
  }
}

// 5.1. События документа и окна

$(window).on("resize", function () {
  console.log("5.1.2: window.innerWidth =", window.innerWidth);
});

let originalTitle = document.title;

document.addEventListener("visibilitychange", function () {
  if (document.hidden) {
    document.title = "Вернись";
  } else {
    document.title = originalTitle;
  }
});

// 5.3. Каталог из seed.json

async function loadSeed(url) {
  let res = await fetch(url);
  if (!res.ok) throw new Error("HTTP " + res.status + " " + res.statusText);
  return res.json();
}

async function init() {
  try {
    await library.load();
    renderAuth();
    refresh();
    renderHistory();
  } catch (err) {
    console.error("Не удалось загрузить данные: " + err.message);
  }
}

init();