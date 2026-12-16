// 3.3. Класс Library: метод find
// 3.5. Выдача книги: takeBook, getActiveLoans

class Library {
  constructor({ books, users, loans }) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = null;
  }

  // 3.3. Поиск, фильтр, сортировка
  find({ query = "", genre = "", sortKey = null, sortDir = 1 } = {}) {
    let list = this.books.filter(b => {
      const q = query.toLowerCase();
      const matchQuery = !q
        || b.title.toLowerCase().includes(q)
        || b.author.toLowerCase().includes(q);
      const matchGenre = !genre || b.genre === genre;
      return matchQuery && matchGenre;
    });

    if (sortKey) {
      list = list.slice().sort((a, b) => {
        const av = a[sortKey];
        const bv = b[sortKey];
        if (typeof av === "number" && typeof bv === "number") {
          return (av - bv) * sortDir;
        }
        return String(av).localeCompare(String(bv), "ru") * sortDir;
      });
    }

    return list;
  }

  // 3.5. Взять книгу
  takeBook(bookId) {
    if (!this.currentUser) {
      throw new Error("Войдите, чтобы взять книгу");
    }
    const book = this.books.find(b => b.id === bookId);
    if (!book) {
      throw new Error("Книга не найдена");
    }
    if (!book.available) {
      throw new Error("Книга уже выдана");
    }

    const newId = Math.max(0, ...this.loans.map(l => l.id)) + 1;
    const today = new Date().toISOString().slice(0, 10);

    this.loans.push({
      id: newId,
      userId: this.currentUser.id,
      bookId: book.id,
      takenAt: today,
      returnedAt: null,
      rating: null
    });

    book.available = false;
    return book;
  }

  // 3.5. Активные выдачи пользователя
  getActiveLoans(userId) {
    return this.loans.filter(l => l.userId === userId && l.returnedAt === null);
  }
}

// Создаём экземпляр
const library = new Library({ books, users, loans });