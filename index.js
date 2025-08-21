const express = require('express');
const { chromium } = require('playwright');
const fs = require('fs');

async function scrapeCategories(url, selector, shouldSaveToFile) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await page.goto(url);

    const categories = await page.$$eval(selector, items =>
      items.map(item => item.textContent.trim())
    );

    if (shouldSaveToFile) {
      fs.writeFileSync('categories.json', JSON.stringify(categories, null, 2));
    }

    return categories;
  } finally {
    await browser.close();
  }
}

const app = express();

app.get('/api/categories', async (req, res) => {
  const { url, selector, save } = req.query;

  if (!url || !selector) {
    return res.status(400).json({
      error: 'Missing required query parameters: url and selector'
    });
  }

  try {
    const categories = await scrapeCategories(url, selector, save === 'true');
    return res.json({ categories });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Unknown error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});