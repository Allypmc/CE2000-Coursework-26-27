const express = require('express');
const path = require('path');

const app = express();

// Set EJS as the view engine
app.set('view engine', 'ejs');

// Tell Express where the EJS files are stored
app.set('views', path.join(__dirname, 'views'));

// Allow access to CSS, images and other static files
app.use(express.static(path.join(__dirname, 'public')));

// Home page
app.get('/', (req, res) => {
    res.render('pages/index');
});

// About page
app.get('/about', (req, res) => {
    res.render('pages/about');
});

// Contact page
app.get('/contact', (req, res) => {
    res.render('pages/contact');
});

module.exports = app;
