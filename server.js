const app = require('./devops/src/app');
const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Application lancée sur http://localhost:${port}`);
});
