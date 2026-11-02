const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Serve static assets from root and also mount under /img so /img/* paths resolve cleanly
app.use(express.static(__dirname));
app.use('/img', express.static(__dirname));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Shopwithme server running on http://0.0.0.0:${PORT}`);
});
