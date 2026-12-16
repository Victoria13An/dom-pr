(function () {
// 1. Замена заголовка h1 через textContent
document.querySelector('h1').textContent = "Библиотека колледжа";

// 2. Текущий год в подвал
let currentYear = new Date().getFullYear();
document.querySelector('#year').textContent = currentYear;

// 3. Приветствие через textContent + ссылка через insertAdjacentHTML
let authBlock = document.querySelector('#auth');
authBlock.textContent = "Здравствуйте, Анна!";
authBlock.insertAdjacentHTML("beforeend", ' <a href="#">Выйти</a>');

// 4. Два варианта с тегом <b>Анна</b>
// Вариант А (textContent): теги выводятся как обычный текст,
// на странице будет видно буквально "Здравствуйте, <b>Анна</b>!".
authBlock.textContent = "Здравствуйте, <b>Анна</b>!";

// Вариант Б (innerHTML): строка разбирается как HTML,
// тег <b> срабатывает — слово "Анна" становится жирным.
authBlock.innerHTML = "Здравствуйте, <b>Анна</b>!";


// 1. Значения data-sort всех заголовков, у которых этот атрибут есть
let sortableThs = document.querySelectorAll('th[data-sort]');
sortableThs.forEach(th => {
    console.log("2.2.A.1:", th.dataset.sort);
});

// 2. Атрибут title для кнопок .take
let takeButtons = document.querySelectorAll('.take');
takeButtons.forEach(btn => {
    if (btn.disabled) {
        btn.title = "Книга выдана";
    } else {
        btn.title = "Взять книгу";
    }
});

// 3. «Вернуть» книгу с id=6
let row6 = document.querySelector('tr[data-id="6"]');
if (row6) {
    row6.dataset.available = "true";
    let btn6 = row6.querySelector('.take');
    btn6.disabled = false;
    btn6.textContent = "Взять";
}


// 1. Подсветка строк с рейтингом >= 4.5
let allRows = document.querySelectorAll('tr.book');
allRows.forEach(row => {
    let ratingCell = row.querySelector('.rating');
    let rating = parseFloat(ratingCell.textContent);
    if (rating >= 4.5) {
        row.classList.add('highlight');
    }
});

// 2. Показ и скрытие формы входа через classList
let loginForm = document.querySelector('#login');
loginForm.classList.remove('hidden');
setTimeout(() => {
    loginForm.classList.add('hidden');
}, 2000);

// 3. Есть ли у первой строки класс highlight, и её className
let firstRow = document.querySelector('tr.book');
console.log("2.3.A.3: has highlight?", firstRow.classList.contains('highlight'));
console.log("2.3.A.3: className =", firstRow.className);

// 4. Прозрачность для недоступных книг, потом убрать
let unavailableRows = document.querySelectorAll('tr.book[data-available="false"]');
unavailableRows.forEach(row => {
    row.style.opacity = "0.5";
});
unavailableRows.forEach(row => {
    row.style.removeProperty("opacity");
});


let myList = document.querySelector('#my-list');

// 1. В конец списка
let li1 = document.createElement('li');
li1.textContent = "Гиперион";
myList.append(li1);

// 2. В начало списка
let li2 = document.createElement('li');
li2.textContent = "Война и мир";
myList.prepend(li2);

// 3. После первого
let li3 = document.createElement('li');
li3.textContent = "Собачье сердце";
let firstLi = myList.firstElementChild;
if (firstLi) {
    firstLi.after(li3);
}

// 4. Удалить последний
let lastLi = myList.lastElementChild;
if (lastLi) {
    lastLi.remove();
}

// 5. Заменить второй
let secondLi = myList.children[1];
if (secondLi) {
    let li5 = document.createElement('li');
    li5.textContent = "Солярис";
    secondLi.replaceWith(li5);
}

// 6. Копия первой строки каталога
let firstCatalogRow = document.querySelector('tr.book');
if (firstCatalogRow) {
    let cloneRow = firstCatalogRow.cloneNode(true);
    cloneRow.dataset.id = "7";
    cloneRow.querySelector('.title').textContent = "Копия";
    document.querySelector('#books tbody').append(cloneRow);
}


function createRow(book) {
    let tr = document.createElement('tr');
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
        <td><button class="take" type="button" ${book.available ? '' : 'disabled'}>${book.available ? 'Взять' : 'Выдана'}</button></td>
    `;
    tr.innerHTML = html;
    return tr;
}

function renderCatalog(list) {
    let tbody = document.querySelector('#books tbody');
    tbody.innerHTML = "";
    list.forEach(book => {
        tbody.append(createRow(book));
    });
}

// Проверочные вызовы
renderCatalog(books);
renderCatalog(books.filter(b => b.available));
renderCatalog(books.filter(b => b.genre === "Роман"));
renderCatalog(books.slice().sort((a, b) => b.year - a.year));
renderCatalog([]);
renderCatalog([{ id: 99, title: "<i>Тест</i>", author: "Автор", year: 2026, genre: "Роман", available: true, rating: 5 }]);


function renderMyBooks(userId) {
    let myListElement = document.querySelector('#my-list');
    myListElement.innerHTML = "";

    let userLoans = loans.filter(loan => loan.userId === userId && loan.returnedAt === null);

    if (userLoans.length === 0) {
        let emptyLi = document.createElement('li');
        emptyLi.textContent = "Нет активных книг";
        myListElement.append(emptyLi);
        return;
    }

    userLoans.forEach(loan => {
        let book = books.find(b => b.id === loan.bookId);
        if (book) {
            let li = document.createElement('li');
            li.textContent = book.title + " — взята " + loan.takenAt;
            myListElement.append(li);
        }
    });
}

renderMyBooks(1);
renderMyBooks(2);
renderMyBooks(99);


$(function () {

  // 6.1.1. Клик по кнопке .take — выдать/вернуть книгу
  $(document).on('click', '.take', function () {
    const $row = $(this).closest('tr.book');
    const id = $row.data('id');
    const available = $row.data('available') === true;
    $row.data('available', !available)
        .attr('data-available', String(!available));
    $(this).prop('disabled', available)
           .text(available ? 'Выдана' : 'Взять');
    console.log('6.1.1: книга', id, 'теперь', !available ? 'доступна' : 'выдана');
  });

  // 6.1.2. Клик по кнопке #login-btn — показать/скрыть форму входа
  $(document).on('click', '#login-btn', function () {
    $('#login').toggleClass('hidden');
  });

  // 6.1.3. Отправка формы #login-form
  $(document).on('submit', '#login-form', function (e) {
    e.preventDefault();
    const login = $(this).find('[name="login"]').val();
    const password = $(this).find('[name="password"]').val();
    const user = users.find(u => u.login === login && u.password === password);
    const $err = $('#login-error');
    if (user) {
      $('#auth').text('Здравствуйте, ' + user.name + '!');
      $('#login').addClass('hidden');
      $err.text('');
    } else {
      $err.text('Неверный логин или пароль');
    }
  });

  // 6.1.4. Отправка формы #search-form — поиск по названию/автору и жанру
  $(document).on('submit', '#search-form', function (e) {
    e.preventDefault();
    const q = $(this).find('[name="q"]').val().toLowerCase().trim();
    const genre = $(this).find('[name="genre"]').val();
    $('#books tbody tr.book').each(function () {
      const $row = $(this);
      const title = $row.find('.title').text().toLowerCase();
      const author = $row.find('.author').text().toLowerCase();
      const g = $row.data('genre');
      const match = (!q || title.includes(q) || author.includes(q)) && (!genre || g === genre);
      $row.toggle(match);
    });
  });

  // 6.1.5. Отправка формы #add-form — добавление книги
  $(document).on('submit', '#add-form', function (e) {
    e.preventDefault();
    const $form = $(this);
    const title = $form.find('[name="title"]').val().trim();
    const author = $form.find('[name="author"]').val().trim();
    const year = Number($form.find('[name="year"]').val());
    const genre = $form.find('[name="genre"]').val();
    const available = $form.find('[name="available"]').prop('checked');
    const $err = $('#add-error');
    if (!title || !author || !genre) {
      $err.text('Заполните обязательные поля');
      return;
    }
    const newId = Math.max(0, ...$('#books tbody tr.book').map(function () {
      return Number($(this).data('id'));
    }).get()) + 1;
    const book = { id: newId, title, author, year, genre, available, rating: 0 };
    $('#books tbody').append(createRowJQ(book));
    $form[0].reset();
    $err.text('');
  });

  // 6.1.6. Клик по th[data-sort] — сортировка
  $(document).on('click', 'th[data-sort]', function () {
    const field = $(this).data('sort');
    const $tbody = $('#books tbody');
    const $rows = $tbody.find('tr.book').get();
    const idx = { title: 0, author: 1, year: 2, genre: 3, rating: 4 }[field];
    const asc = !$(this).data('asc');
    $(this).data('asc', asc);
    $rows.sort(function (a, b) {
      const av = $(a).find('td').eq(idx).text().trim();
      const bv = $(b).find('td').eq(idx).text().trim();
      if (field === 'year' || field === 'rating') {
        return asc ? Number(av) - Number(bv) : Number(bv) - Number(av);
      }
      return asc ? av.localeCompare(bv) : bv.localeCompare(av);
    });
    $tbody.append($rows);
    console.log('6.1.6: сортировка по', field, asc ? '↑' : '↓');
  });

  // 6.1.7. Клик по ссылке-якорю a[href^="#"] — плавный скролл
  $(document).on('click', 'a[href^="#"]', function (e) {
    const target = $(this).attr('href');
    if (target === '#' || target.length < 2) return;
    const $target = $(target);
    if ($target.length) {
      e.preventDefault();
      $('html, body').animate({ scrollTop: $target.offset().top }, 400);
    }
  });

  // 6.1.8. Клик по кнопке .btn-delete — удаление строки
  $(document).on('click', '.btn-delete', function () {
    const $row = $(this).closest('tr.book');
    const id = $row.data('id');
    $row.remove();
    console.log('6.1.8: удалена книга', id);
  });

  // 6.1.9. Клик по кнопке .btn-details — показать информацию
  $(document).on('click', '.btn-details', function () {
    const $row = $(this).closest('tr.book');
    const title = $row.find('.title').text().trim();
    const author = $row.find('.author').text().trim();
    alert(title + ' — ' + author);
  });

  // 6.1.10. Клик по элементу #my-list — удалить книгу из «Моих книг»
  $(document).on('click', '#my-list li', function () {
    $(this).remove();
  });

});


// 6.2.1. Заголовки колонок
function getHeadersJQ() {
  return $('#books thead tr:first th').map(function () {
    return $(this).text().trim();
  }).get();
}
console.log('6.2.1:', getHeadersJQ());

// 6.2.2. Автор третьей книги
function getThirdAuthorJQ() {
  return $('#books tbody tr.book').eq(2).find('.author').text().trim();
}
console.log('6.2.2:', getThirdAuthorJQ());

// 6.2.3. «название — год» по всем строкам
function printTitleYearJQ() {
  $('#books tbody tr.book').each(function () {
    const $row = $(this);
    console.log($row.find('.title').text().trim(), '—', $row.find('.year').text().trim());
  });
}
printTitleYearJQ();

// 6.2.4. Название последней книги
function getLastTitleJQ() {
  return $('#books tbody tr.book:last .title').text().trim();
}
console.log('6.2.4:', getLastTitleJQ());

// 6.2.5. Обход строк через nextElementSibling
function printIdsJQ() {
  $('#books tbody tr.book').each(function () {
    console.log('6.2.5 data-id:', $(this).data('id'));
  });
}
printIdsJQ();

// 6.2.6. Десять селекторов

// 1) Все названия книг
function allTitlesJQ() {
  return $('#books tbody tr.book .title').map(function () {
    return $(this).text().trim();
  }).get();
}
console.log('6.2.6.1:', allTitlesJQ());

// 2) Количество доступных книг
function availableCountJQ() {
  return $('#books tbody tr.book[data-available="true"]').length;
}
console.log('6.2.6.2:', availableCountJQ());

// 3) Названия выданных книг
function issuedTitlesJQ() {
  return $('#books tbody tr.book[data-available="false"] .title').map(function () {
    return $(this).text().trim();
  }).get();
}
console.log('6.2.6.3:', issuedTitlesJQ());

// 4) Все книги жанра «Фантастика» по data-genre
function fantasyJQ() {
  return $('#books tbody tr.book[data-genre="Фантастика"] .title').map(function () {
    return $(this).text().trim();
  }).get();
}
console.log('6.2.6.4:', fantasyJQ());

// 5) Книги Булгакова (фильтр массива)
function bulgakovJQ() {
  return $('#books tbody tr.book').filter(function () {
    return $(this).find('.author').text().includes('Булгаков');
  }).find('.title').map(function () {
    return $(this).text().trim();
  }).get();
}
console.log('6.2.6.5:', bulgakovJQ());

// 6) Последняя строка одним селектором
function lastRowJQ() {
  return $('#books tbody tr:last-child .title').text().trim();
}
console.log('6.2.6.6:', lastRowJQ());

// 7) Чётные строки tbody
function evenIdsJQ() {
  return $('#books tbody tr:nth-child(even)').map(function () {
    return $(this).data('id');
  }).get();
}
console.log('6.2.6.7:', evenIdsJQ());

// 8) Заголовки th[data-sort]
function sortableHeadersJQ() {
  return $('#books th[data-sort]').map(function () {
    return $(this).text().trim();
  }).get();
}
console.log('6.2.6.8:', sortableHeadersJQ());

// 9) Ссылки на якорь
function anchorHrefsJQ() {
  return $('a[href^="#"]').map(function () {
    return $(this).attr('href');
  }).get();
}
console.log('6.2.6.9:', anchorHrefsJQ());

// 10) Обязательные поля формы
function requiredFieldsJQ() {
  return $('#add-form [required]').map(function () {
    return this.name || this.id;
  }).get();
}
console.log('6.2.6.10:', requiredFieldsJQ());

// 6.2.7. Очистка таблицы двумя способами
function clearTableJQ1() {
  $('#books tbody').html('');
  console.log('6.2.7.1 book rows:', $('.book').length);
}
function clearTableJQ2() {
  $('#books tbody').empty();
  console.log('6.2.7.2 book rows:', $('.book').length);
}

// 6.2.8. scout.js на jQuery
function getBookRowsJQ() {
  return $('#books tbody tr.book');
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
  return $('#books tbody tr.book').filter(function () {
    return $(this).find('.author').text().toLowerCase().includes(q);
  }).find('.title').map(function () {
    return $(this).text().trim();
  }).get();
}

function getRowFromButtonJQ(btn) {
  return $(btn).closest('tr');
}

function readBooksJQ() {
  return $('#books tbody tr.book').map(function () {
    const $row = $(this);
    return {
      id: Number($row.data('id')),
      title: $row.find('.title').text().trim(),
      author: $row.find('.author').text().trim(),
      year: Number($row.find('.year').text().trim()),
      genre: $row.find('.genre').text().trim(),
      rating: Number($row.find('.rating').text().trim()),
      available: $row.data('available') === true
    };
  }).get();
}
console.log('6.2.8 readBooks:', readBooksJQ());

function getMyBookIdsJQ() {
  return $('#my-list li').map(function () {
    return Number($(this).data('book-id'));
  }).get();
}
console.log('6.2.9 getMyBookIds:', getMyBookIdsJQ());

// 6.2.10. createRow на jQuery 
function createRowJQ(book) {
  const $tr = $('<tr class="book">')
    .attr('data-id', book.id)
    .attr('data-genre', book.genre)
    .attr('data-available', book.available)
    .append($('<td class="title">').text(book.title))
    .append($('<td class="author">').text(book.author))
    .append($('<td class="year">').text(book.year))
    .append($('<td class="genre">').text(book.genre))
    .append($('<td class="rating">').text(book.rating))
    .append($('<td>').append(
      $('<button class="take" type="button">')
        .text(book.available ? 'Взять' : 'Выдана')
        .prop('disabled', !book.available)
    ));
  return $tr;
}

// 6.2.11. renderCatalog на jQuery
function renderCatalogJQ(list) {
  const $tbody = $('#books tbody');
  $tbody.empty();
  list.forEach(book => $tbody.append(createRowJQ(book)));
}

// 6.2.12. renderMyBooks на jQuery 
function renderMyBooksJQ(userId) {
  const $myList = $('#my-list');
  $myList.empty();
  const userLoans = loans.filter(loan => loan.userId === userId && loan.returnedAt === null);
  if (userLoans.length === 0) {
    $myList.append($('<li>').text('Нет активных книг'));
    return;
  }
  userLoans.forEach(loan => {
    const book = books.find(b => b.id === loan.bookId);
    if (book) {
      $myList.append($('<li>').text(book.title + ' — взята ' + loan.takenAt));
    }
  });
}
})();