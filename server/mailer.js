const nodemailer = require('nodemailer');

const sendExpenseAlert = async (toEmail, title, amount, remaining) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL,
      pass: process.env.EMAIL_PASSWORD
    }
  });

  console.log('Sending email to:', toEmail);
  const mailOptions = {
    from: process.env.EMAIL,
    to: toEmail,
    subject: 'Expense Alert - Expense Tracker',
    html: `
      <h2>Expense Added!</h2>
      <p>You just spent <strong>₹${amount}</strong> on <strong>${title}</strong></p>
      <p>You now have <strong>₹${remaining}</strong> remaining from your salary.</p>
      <br/>
      <p>— Expense Tracker App</p>
    `
  };
  try {
    await transporter.sendMail(mailOptions);
    console.log('Email sent successfully!');
  } catch (err) {
    console.log('Email error:', err.message);
  }
};

module.exports = sendExpenseAlert;
