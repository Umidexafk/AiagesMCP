const express = require('express');
const app = express();
app.use(express.text({type: '*/*'}));
app.post('/', (req, res) => {
  console.log('Dummy Server received:', req.body);
  res.send('Success');
});
app.listen(3000, () => console.log('Dummy server on 3000'));
