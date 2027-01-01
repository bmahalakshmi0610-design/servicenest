const nodemailer = require("nodemailer");
const crypto = require("crypto");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  connectionTimeout: 30000,
  greetingTimeout: 30000,
  socketTimeout: 30000,
});
transporter.verify((error, success) => {
  if (error) {
    console.log("EMAIL CONNECTION ERROR:", error.message);
  } else {
    console.log("EMAIL SERVER READY");
  }
});

const sendBookingEmail = async (to, bookingDetails) => {
  const secret = process.env.EMAIL_RATING_SECRET;

  if (!secret) {
    throw new Error("EMAIL_RATING_SECRET is missing");
  }

  const stars = [1, 2, 3, 4, 5].map((rating) => {
    const token = crypto
      .createHmac("sha256", secret)
      .update(
        `${bookingDetails.bookingId}:${bookingDetails.customerId}:${bookingDetails.providerId}:${rating}`
      )
      .digest("hex");

    const params = new URLSearchParams({
      booking: bookingDetails.bookingId,
      customer: bookingDetails.customerId,
      provider: bookingDetails.providerId,
      rating: String(rating),
      token,
    });

    return `
      <a href="http://localhost:5000/api/reviews/email-rating?${params.toString()}"
         style="font-size:35px; color:#f5a623; text-decoration:none; padding:3px;">
        ★
      </a>
    `;
  }).join("");

  const info = await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: to,
    subject: "ServiceNest - Booking Confirmation",
    html: `
      <h2>Booking Confirmation</h2>
      <p>Your booking has been received successfully!</p>
      <p><b>Service:</b> ${bookingDetails.service}</p>
      <p><b>Provider:</b> ${bookingDetails.providerName}</p>
      <p><b>Date:</b> ${bookingDetails.bookingDate}</p>
      <p><b>Time:</b> ${bookingDetails.timeSlot}</p>

      <p>Thank you for choosing ServiceNest!</p>

      <hr/>

      <h3>Rate Your Experience</h3>
      <p>Click on a star to submit your rating.</p>

      <div>${stars}</div>
    `,
  });

  console.log("EMAIL SEND:", info.messageId);
};

module.exports = sendBookingEmail;

