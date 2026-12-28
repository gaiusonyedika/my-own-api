import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

app.get('/health', (req, res) => {
  res.json({ status: "ok", branch: "staging", timestamp: new Date().toISOString() });
}); 

const services = [
  { id: 1, category: " [entity-Instagram|canonical_name=Instagram] ", name: " [entity-Instagram|canonical_name=Instagram] Followers", wholesale: 1000, price: 2500, min: 100, max: 100000 },
  { id: 2, category: " [entity-Instagram|canonical_name=Instagram] ", name: " [entity-Instagram|canonical_name=Instagram] Likes", wholesale: 400, price:1200, min: 50, max: 50000 },
  { id: 3, category: "TikTok", name: "TikTok Foolwers", wholesale: 1200, price: 3000, min: 100, max: 50000 },
  { id: 4, category: "TikTok", name: "TikTok Likes", whloesale: 350, price: 900, min: 100, max: 100000 },
  { id: 5, category: "YouTube", name: "YouTube Views", wholesale: 800, price: 1800, min: 500, max: 1000000 },
  { id: 6, category: "YouTube", name: "YouTube Subscribers", whloesale: 7000, price: 15000, min: 100, max: 10000 },
];

let orders = [];
let balance = 0;
let totalProfit = 0;

app.get('/api/services', (req, res) => {
  res.json(services);
});

app.get('/api/balance', (req, res) => {
  res.json({ balance });
});
app.get('/api/orders', (req, res) => {
  res.json(orders);
});

app.post('/api/orders', (req, res) => {
  const { service_id, link, quantity } = req.body;
  const service = services.find(s => s.id == service_id);
  if (!service) return res.status(400).json({ error: "Service not found "});
  if (quantity < service.min || quantity > service.max) return res.status(400).json({ error: `Quantity must be ${service.min} - ${service.max}` });
  const charge = Math.round((service.price / 1000) * quantity);
  const cost = Math.round((service.wholesale / 1000) * quantity);
  const profit = charge - cost;
  if (balance < charge) return res.status(400).json({ error: "Insufficient balance. Please Add Funds." });
  balance -= charge;
  totalProfit += profit;
  const order = { id: orders.length + 1, service: service.name, link, quantity, charge, profit, status: "pending", date: new Date().toISOString() };
  orders.push(order);
  res.json(order);
});


app.post('/api/topup', (req, res) => {
  const { amount, method } = req.body;
  if (amount < 1000) return res.status(400).json({ error: "Min topup is 1000" });
  balance += Number(amount);
  res.json({ success: true, new_balance: balance, message: "" + amount + " added via " + method });
});


app.get('/api/admin/stats', (req, res) => {
  const totalSales = orders.reduce((s, o) => s + o.charge, 0);
  res.json({ totalSales, totalProfit, totalOrders: orders.length, balance });
});

export default app;
