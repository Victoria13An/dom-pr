class Library {
  constructor({ books = [], users = [], loans = [] } = {}) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = null;
  }

  // 5.3 + 5.4. Загрузка: localStorage → seed.json
  async load() {
    const saved = localStorage.getItem("library");
    if (saved) {
      const data = JSON.parse(saved);
      this.books = data.books || [];
      this.users = data.users || [];
      this.loans = data.loans || [];
      if (data.currentUserId) {
        this.currentUser = this.users.find(u => u.id === data.currentUserId) || null;
      }
      return;
    }

    const res = await fetch("seed.json");
    if (!res.ok) throw new Error("HTTP " + res.status + " " + res.statusText);
    const data = await res.json();
    this.books = data.books || [];
    this.users = data.users || [];
    this.loans = data.loans || [];
  }

  // 5.4. Сохранение
  save() {
    localStorage.setItem("library", JSON.stringify({
      books: this.books,
      users: this.users,
      loans: this.loans,
      currentUserId: this.currentUser ? this.currentUser.id : null
    }));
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
    if (!this.currentUser) throw new Error("Войдите, чтобы взять книгу");
    const book = this.books.find(b => b.id === bookId);
    if (!book) throw new Error("Книга не найдена");
    if (!book.available) throw new Error("Книга уже выдана");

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
    this.save();
    return book;
  }

  // 3.5. Активные выдачи
  getActiveLoans(userId) {
    return this.loans.filter(l => l.userId === userId && l.returnedAt === null);
  }

  // 4.3. Вход
  login(login, password) {
    const user = this.users.find(u => u.login === login && u.password === password);
    if (!user) throw new Error("Неверный логин или пароль");
    this.currentUser = user;
    this.save();
    return user;
  }

  // 4.3. Выход
  logout() {
    this.currentUser = null;
    this.save();
  }

  // 4.4. Добавление книги
  addBook(data) {
    const title = (data.title || "").trim();
    const author = (data.author || "").trim();
    const year = Number(data.year);
    const genre = data.genre;
    const available = data.available === "on" || data.available === true;

    if (title.length < 2) throw new Error("Название должно быть не короче 2 символов");
    if (!author) throw new Error("Автор не может быть пустым");
    if (!Number.isInteger(year) || year < 1450 || year > 2026) {
      throw new Error("Год должен быть целым числом от 1450 до 2026");
    }
    const allowed = ["Роман", "Фантастика", "Повесть"];
    if (!allowed.includes(genre)) throw new Error("Недопустимый жанр");

    const newId = Math.max(0, ...this.books.map(b => b.id)) + 1;
    const book = {
      id: newId,
      title,
      author,
      year,
      genre,
      available,
      rating: 0
    };
    this.books.push(book);
    this.save();
    return book;
  }

  // 4.5. История
  getHistory(userId) {
    return this.loans.filter(l => l.userId === userId && l.returnedAt !== null);
  }

  // 4.5. Вернуть книгу
  returnBook(loanId) {
    const loan = this.loans.find(l => l.id === loanId);
    if (!loan) throw new Error("Выдача не найдена");
    if (loan.returnedAt !== null) throw new Error("Книга уже возвращена");

    loan.returnedAt = new Date().toISOString().slice(0, 10);
    const book = this.books.find(b => b.id === loan.bookId);
    if (book) book.available = true;
    this.save();
    return loan;
  }

  // 4.5. Оценка
  rateLoan(loanId, rating) {
    const loan = this.loans.find(l => l.id === loanId);
    if (!loan) throw new Error("Выдача не найдена");
    if (loan.returnedAt === null) throw new Error("Сначала верните книгу");
    const r = Number(rating);
    if (!Number.isInteger(r) || r < 1 || r > 5) {
      throw new Error("Оценка должна быть от 1 до 5");
    }
    loan.rating = r;
    this.save();
    return loan;
  }
}

const library = new Library();