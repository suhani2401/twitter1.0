const express = require('express');
const path = require('path');
const bodyparser = require('body-parser');
require('dotenv').config();
const Routes = require('./routes/route.js');

const app = express();
const port = process.env.PORT;

//view engine
app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));

//middleware
app.set(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(bodyparser.urlencoded({ extended: false }));

app.get('/', (req, res) => {
    res.render('index');
});

app.use(Routes);

app.listen(port, () => {
    console.log(`Server Running on port ${port}!, http://127.0.0.1:${port}`);
});