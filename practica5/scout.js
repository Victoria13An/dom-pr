function getBookRows() {
    return $('tr.book');
}

function getRowBookById(id) {
    return $('tr.book').filter(function () {
        return $(this).data('id') == id;
    }).first();
}

function getAvailableTitles() {
    return $('tr.book[data-available="true"] .title').map(function () {
        return $(this).text();
    }).get();
}

function findByAuthor(text) {
    let search = text.toLowerCase();
    return $('tr.book').filter(function () {
        return $(this).find('.author').text().toLowerCase().indexOf(search) !== -1;
    }).find('.title').map(function () {
        return $(this).text();
    }).get();
}

function getRowFromButton(btn) {
    return $(btn).closest('tr');
}

function readBooks() {
    return $('tr.book').map(function () {
        let $r = $(this);
        return {
            id: Number($r.data('id')),
            title: $r.find('.title').text(),
            author: $r.find('.author').text(),
            year: Number($r.find('.year').text()),
            genre: $r.find('.genre').text(),
            rating: Number($r.find('.rating').text()),
            available: $r.attr('data-available') === "true"
        };
    }).get();
}

function getMyBookIds() {
    return $('#my-list').children().map(function () {
        return Number($(this).data('book-id'));
    }).get();
}