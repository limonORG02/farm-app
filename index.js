const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('public'));

const dbPath = path.join(__dirname, 'animals.json');

// функция чтения
function readAnimals() {
  const data = fs.readFileSync(dbPath, 'utf-8');
  return JSON.parse(data);
}

// функция записи
function writeAnimals(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
}

// GET
app.get('/api/animals', (req, res) => {
  const animals = readAnimals();
  res.json(animals);
});

// POST
app.post('/api/animals', (req, res) => {
  const animals = readAnimals();
  const { type, name } = req.body;
  if (!type || !name) return res.status(400).json({ error: 'Нужно указать type и name' });

  const newAnimal = { id: animals.length ? animals[animals.length - 1].id + 1 : 1, type, name };
  animals.push(newAnimal);
  writeAnimals(animals);

  res.json(newAnimal);
});

// PUT
app.put('/api/animals/:id', (req, res) => {
  const animals = readAnimals();
  const id = parseInt(req.params.id);
  const animal = animals.find(a => a.id === id);
  if (!animal) return res.status(404).json({ error: 'Животное не найдено' });

  const { type, name } = req.body;
  if (type) animal.type = type;
  if (name) animal.name = name;

  writeAnimals(animals);
  res.json(animal);
});

// DELETE
app.delete('/api/animals/:id', (req, res) => {
  let animals = readAnimals();
  const id = parseInt(req.params.id);
  const index = animals.findIndex(a => a.id === id);
  if (index === -1) return res.status(404).json({ error: 'Животное не найдено' });

  const deleted = animals.splice(index, 1);
  writeAnimals(animals);

  res.json(deleted[0]);
});

app.listen(PORT, () => console.log(`🔥 Сервер работает на порту ${PORT}`));
