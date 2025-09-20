const express = require('express');
const app = express();
const fs = require('fs');
const path = require('path');
const PORT = 3000;

// мидлвар
app.use(express.json());
app.use(express.static('public'));

// "база данных" в файле
const dbFile = path.join(__dirname, 'animals.json');
let animals = [];

// если файл есть — читаем
if (fs.existsSync(dbFile)) {
  animals = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
}

// сохраняем в файл
function saveDB() {
  fs.writeFileSync(dbFile, JSON.stringify(animals, null, 2));
}

// ====== РОУТЫ ======

// список животных
app.get('/api/animals', (req, res) => {
  res.json(animals);
});

// добавить животное
app.post('/api/animals', (req, res) => {
  const { type, name } = req.body;
  if (!type || !name) {
    return res.status(400).json({ error: 'Нужно указать type и name' });
  }
  const newAnimal = { id: Date.now(), type, name };
  animals.push(newAnimal);
  saveDB();
  res.json(newAnimal);
});

// удалить животное
app.delete('/api/animals/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const before = animals.length;
  animals = animals.filter(a => a.id !== id);
  if (animals.length === before) {
    return res.status(404).json({ error: 'Животное не найдено' });
  }
  saveDB();
  res.json({ success: true });
});

// запуск
app.listen(PORT, () => {
  console.log(`🚀 Сервер работает на http://localhost:${PORT}`);
});
