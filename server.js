require('dotenv').config();

const express = require('express');
const path = require('path');
const { Resend } = require('resend');

const app = express();

// Resend email service
const resend = new Resend(process.env.RESEND_API_KEY);

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// EJS configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// ===============================
// WEBSITE PAGE ROUTES
// ===============================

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

// ===============================
// CONTACT FORM SUBMISSION
// ===============================

app.post('/contact', async (req, res) => {

    // Get customer information from the contact form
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

        // Check whether Resend returned an error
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

        // Display email sending errors in the Codio terminal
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
// START SERVER
// ===============================

const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

app.listen(PORT, HOST, () => {
    console.log(`Server is running on http://${HOST}:${PORT}`);
});
