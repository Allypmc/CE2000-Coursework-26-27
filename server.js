
// Load environment variables
require("dotenv").config();

// Prefer IPv4 connections
const dns = require("node:dns");
dns.setDefaultResultOrder("ipv4first");

// Import packages
const express = require("express");
const path = require("path");
const nodemailer = require("nodemailer");

// Create Express application
const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Set EJS as the view engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Static files (CSS, JavaScript and images)
app.use(express.static(path.join(__dirname, "public")));

// Configure Nodemailer
const transporter = nodemailer.createTransport({
    service: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Test Gmail connection
transporter.verify((error, success) => {
    if (error) {
        console.error("Gmail connection failed:", error);
    } else {
        console.log("Gmail connection successful!");
    }
});

// HOME PAGE
app.get("/", (req, res) => {
    res.render("pages/index");
});

// ABOUT PAGE
app.get("/about", (req, res) => {
    res.render("pages/about");
});

// CONTACT PAGE
app.get("/contact", (req, res) => {
    res.render("pages/contact");
});

// CONTACT FORM SUBMISSION
app.post("/contact", async (req, res) => {

    // Get customer information from the contact form
    const { name, dob, email, tel, inquiry } = req.body;

    // Check required fields
    if (!name || !dob || !email || !tel || !inquiry) {
        return res.status(400).send(
            "Please complete all fields."
        );
    }

    // Basic email address validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).send(
            "Please enter a valid email address."
        );
    }

    try {

        // Send customer enquiry using Nodemailer
        await transporter.sendMail({

            from: process.env.EMAIL_USER,

            to: process.env.RECEIVER_EMAIL,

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

        // Display email error in Codio terminal
        console.error("Email sending failed!");
        console.error("Error code:", error.code);
        console.error("Error command:", error.command);
        console.error("Error response:", error.response);
        console.error("Full error:", error.message);

        // Display error message to customer
        res.status(500).send(`
            <!DOCTYPE html>
            <html lang="en">

            <head>
                <meta charset="UTF-8">
                <meta name="viewport"
                      content="width=device-width, initial-scale=1.0">

                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
                      rel="stylesheet">

                <title>Email Error - Motorbikes R US</title>
            </head>

            <body class="bg-light">

                <div class="container text-center mt-5">

                    <div class="card shadow p-5">

                        <h1 class="text-danger">
                            Something Went Wrong
                        </h1>

                        <p>
                            Unfortunately, your enquiry could not be sent.
                            Please try again.
                        </p>

                        <a href="/contact"
                           class="btn btn-dark mt-3">
                            Return to Contact Page
                        </a>

                    </div>

                </div>

            </body>
            </html>
        `);
    }
});

// START SERVER
const PORT = process.env.PORT || 3000;
const HOST = "0.0.0.0";

app.listen(PORT, HOST, () => {
    console.log(
        `Server is running on http://${HOST}:${PORT}`
    );
});
