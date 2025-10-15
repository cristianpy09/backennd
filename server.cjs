const express = require("express");
const fs = require("fs");
const cors = require("cors");
const app = express();
const path = require("path");


app.use(cors());
app.use(express.json());

const DATA_PATH = path.join(__dirname, "data.json");

function readData() {
  return JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
}

function writeData(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
}

// 🔹 LOGIN
app.post("/login", (req, res) => {
  try {
    const { username, password } = req.body;
    const db = readData();
    const user = db.users.find(
      (u) => u.username === username && u.password === password
    );

    if (user) {
      res.json({ success: true, user });
    } else {
      res.status(401).json({ success: false, message: "Credenciales inválidas" });
    }
  } catch (error) {
    console.error("Error en /login:", error);
    res.status(500).json({ success: false, message: "Error interno del servidor" });
  }
});

// 🔹 CRUD DE PRODUCTOS
app.get("/api/products", (req, res) => {
  const db = readData();
  res.json(db.products);
});

app.post("/api/products", (req, res) => {
  const db = readData();
  const product = req.body;

  // Validar SKU único
  if (db.products.find(p => p.sku === product.sku)) {
    return res.status(400).json({ message: "SKU ya existe" });
  }

  product.id = Date.now();
  product.createdAt = new Date().toISOString();
  db.products.push(product);
  writeData(db);

  console.log("POST /api/products (simulación HTTP)");
  res.status(201).json(product);
});

app.put("/api/products/:id", (req, res) => {
  const db = readData();
  const id = Number(req.params.id);
  const index = db.products.findIndex(p => p.id === id);

  if (index === -1) return res.status(404).json({ message: "Producto no encontrado" });

  db.products[index] = { ...db.products[index], ...req.body };
  writeData(db);
  console.log("PUT /api/products/:id (simulación HTTP)");
  res.json(db.products[index]);
});

app.delete("/api/products/:id", (req, res) => {
  const db = readData();
  const id = Number(req.params.id);
  db.products = db.products.filter(p => p.id !== id);
  writeData(db);
  console.log("DELETE /api/products/:id (simulación HTTP)");
  res.json({ message: "Producto eliminado" });
});

app.listen(3001, () => console.log("🚀 Server running on http://localhost:3001"));
