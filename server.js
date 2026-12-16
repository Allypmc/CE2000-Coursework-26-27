
require('dotenv').config();

const express = require('express');
const path = require('path');
const { Resend } = require('resend');

const app = express();

// ===============================
// RESEND EMAIL CONFIGURATION
// ===============================

const resend = new Resend(process.env.RESEND_API_KEY);

// ===============================
// MIDDLEWARE
// ===============================

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ===============================
// EJS CONFIGURATION
// ===============================

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ===============================
// STATIC FILES
// ===============================

app.use(express.static(path.join(__dirname, 'public')));

// ===============================
// HOME PAGE WITH MOTORCYCLE API
// ===============================

app.get('/', async (req, res) => {

    try {

        // Request motorcycle manufacturers from external API
        const response = await fetch(
            'https://vpic.nhtsa.dot.gov/api/vehicles/GetMakesForVehicleType/motorcycle?format=json'
        );

        if (!response.ok) {
            throw new Error('Motorcycle API request failed');
        }

        const data = await response.json();

        // Get the first six manufacturers
        const manufacturers = data.Results.slice(0, 6);

        // Display homepage with API data
        res.render('pages/index', {
            manufacturers: manufacturers
        });

    } catch (error) {

        console.error('Motorcycle API error:', error);

        // Display homepage even if API is unavailable
        res.render('pages/index', {
            manufacturers: []
        });

    }

});

// ===============================
// ABOUT PAGE
// ===============================

app.get('/about', (req, res) => {

    res.render('pages/about');

});

// ===============================
// CONTACT PAGE
// ===============================

app.get('/contact', (req, res) => {

    res.render('pages/contact');

});

// ===============================
// CONTACT FORM SUBMISSION
// ===============================

app.post('/contact', async (req, res) => {

    // Get customer information from contact form
    const { name, dob, email, tel, inquiry } = req.body;

    // Check required fields
    if (!name || !dob || !email || !tel || !inquiry) {

        return res.status(400).send(
            'Please complete all fields.'
        );

    }

    // Basic email address validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

        return res.status(400).send(
            'Please enter a valid email address.'
        );

    }

    try {

        // Send customer enquiry using Resend
        const { data, error } = await resend.emails.send({

            from: 'Motorbikes R US <onboarding@resend.dev>',

            to: [process.env.RECEIVER_EMAIL],

            replyTo: email,

            subject: `New Motorbikes R US Enquiry from ${name}`,

            text: `
New Contact Form Submission

Name: ${name}
Date of Birth: ${dob}
Email: ${email}
Phone Number: ${tel}

Customer Inquiry:
${inquiry}
            `

        });

        // Check for Resend errors
        if (error) {

            console.error('Resend error:', error);

            throw new Error(error.message);

        }

        console.log('Email sent successfully:', data.id);

        // Successful submission confirmation page
        res.send(`
            <!DOCTYPE html>
            <html lang="en">

            <head>
                <meta charset="UTF-8">

                <meta name="viewport"
                      content="width=device-width, initial-scale=1.0">

                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
                      rel="stylesheet">

                <title>Enquiry Sent - Motorbikes R US</title>
            </head>

            <body class="bg-light">

                <div class="container text-center mt-5">

                    <div class="card shadow p-5">

                        <h1 class="text-success">
                            Thank You!
                        </h1>

                        <p class="lead">
                            Your enquiry has been sent successfully.
                        </p>

                        <p>
                            Thank you for contacting Motorbikes R US.
                            We will get back to you as soon as possible.
                        </p>

                        <a href="/"
                           class="btn btn-dark mt-3">
                            Return to Home Page
                        </a>

                    </div>

                </div>

            </body>
            </html>
        `);

    } catch (error) {

        // Display email sending errors
        console.error('Email sending failed:', error);

        res.status(500).send(`
            <div class="container text-center mt-5">

                <div class="card shadow p-5">

                    <h1 class="text-danger">
                        Something Went Wrong
                    </h1>

                    <p>
                        Sorry, we could not send your enquiry.
                        Please try again later.
                    </p>

                    <a href="/contact"
                       class="btn btn-dark mt-3">
                        Return to Contact Page
                    </a>

                </div>

            </div>
        `);

    }

});

// ===============================
// MOTORCYCLE MANUFACTURERS API
// ===============================

app.get('/motorcycles', async (req, res) => {

    try {

        // Request motorcycle manufacturers
        const response = await fetch(
            'https://vpic.nhtsa.dot.gov/api/vehicles/GetMakesForVehicleType/motorcycle?format=json'
        );

        if (!response.ok) {
            throw new Error('Motorcycle API request failed');
        }

        const data = await response.json();

        const data = await response.json();

        console.log('Motorcycle manufacturers found:', data.Count);

        const manufacturers = data.Results.slice(0, 6);

        // Display manufacturers page
        res.render('pages/motorcycles', {
            manufacturers: data.Results
        });

    } catch (error) {

        console.error('Motorcycle API error:', error);

        res.status(500).send(
            'Unable to retrieve motorcycle manufacturers.'
        );

    }

});

// ===============================
// MOTORCYCLE MODELS API
// ===============================

app.get('/motorcycles/:make', async (req, res) => {

    try {

        const make = req.params.make;

        // Request models for selected manufacturer
        const response = await fetch(
            `https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeYear/make/${encodeURIComponent(make)}/vehicletype/motorcycle?format=json`
        );

        if (!response.ok) {
            throw new Error('Motorcycle models API request failed');
        }

        const data = await response.json();

        // Display motorcycle models page
        res.render('pages/motorcycle-models', {
            make: make,
            models: data.Results
        });

    } catch (error) {

        console.error('Motorcycle models API error:', error);

        res.status(500).send(
            'Unable to retrieve motorcycle models.'
        );

    }

});

// ===============================
// START SERVER
// ===============================

const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

app.listen(PORT, HOST, () => {

    console.log(
        `Server is running on http://${HOST}:${PORT}`
    );

});
