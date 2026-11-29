const { DatabaseSync } = require("node:sqlite");

const db = new DatabaseSync("schedule.db");

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS lessons (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL,
    teacher TEXT NOT NULL,
    room TEXT NOT NULL,
    time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    day TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY,
    lesson_id INTEGER NOT NULL,
    text TEXT NOT NULL
      CHECK (length(trim(text)) > 0 AND length(text) <= 500),
    author TEXT NOT NULL DEFAULT 'гость',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (lesson_id) REFERENCES lessons(id)
  );
`);

function transaction(fn) {
  db.exec("BEGIN");

  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

const { count } = db.prepare("SELECT COUNT(*) AS count FROM lessons").get();

if (count === 0) {
  const lessons = [
    [
      1,
      "Математика",
      "Лекция",
      "Иванов И.И.",
      "101",
      "09:00",
      "10:30",
      "Понедельник",
    ],
    [
      2,
      "Программирование",
      "Практика",
      "Петров П.П.",
      "203",
      "11:00",
      "12:30",
      "Понедельник",
    ],
    [
      3,
      "Базы данных",
      "Лабораторная",
      "Сидоров С.С.",
      "305",
      "09:00",
      "10:30",
      "Вторник",
    ],
    [
      4,
      "Веб-разработка",
      "Практика",
      "Кузнецов А.А.",
      "204",
      "11:00",
      "12:30",
      "Среда",
    ],
    [
      5,
      "Компьютерные сети",
      "Лекция",
      "Смирнов Д.Д.",
      "110",
      "13:00",
      "14:30",
      "Четверг",
    ],
    [
      6,
      "Операционные системы",
      "Лекция",
      "Волков В.В.",
      "220",
      "10:00",
      "11:30",
      "Пятница",
    ],
  ];

  const insert = db.prepare(`
    INSERT INTO lessons
      (id, title, type, teacher, room, time, end_time, day)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  transaction(() => {
    for (const lesson of lessons) {
      insert.run(...lesson);
    }
  });

  console.log("База заполнена: 6 занятий");
}

module.exports = { db, transaction };
