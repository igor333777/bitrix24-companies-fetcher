const express = require('express');
const cors = require('cors');
const path = require('path');
const bitrix24Service = require('./services/bitrix24Service');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// API endpoint для получения компаний
app.get('/api/companies', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10000;
    const companies = await bitrix24Service.getAllCompanies(limit);
    
    res.json({
      success: true,
      count: companies.length,
      companies: companies
    });
  } catch (error) {
    console.error('Ошибка при получении компаний:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Главная страница
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});

