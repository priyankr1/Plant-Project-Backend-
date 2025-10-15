import nodemailer from 'nodemailer'
import { convert } from "html-to-text";
 class Email {
  constructor(user) {
    this.to = user.email;
    if (user.name) {
      this.firstName = user.name.split(" ")[0];
    }
    this.from = process.env.Email_Username;
  }

  newTransport() {
    return nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.Email_Username,
        pass: process.env.Email_Password,
      },
      logger: true, 
      debug: true,
    });
  }

  async send(subject, message, email = this.to) {
    // 1) Define the email options
    const mailOptions = {
      from: this.from,
      to: email,
      subject,
      html: message, // HTML message content
      text: convert(message, { wordwrap: 130 }), // Plain-text version of the email
    };

    // 2) Create a transport and send the email
    try {
      console.log("message in process");
       const main=async()=>{
      await this.newTransport().sendMail(mailOptions);
      console.log("message is sended");}
      await main().catch(console.error)

    } catch (err) {
      console.error("Error sending email:", err);
      throw new Error("Failed to send email.");
    }
  }

  async sendWelcome() {
    const message = `
      <h1>Welcome to the PlantV Website.</h1>
      <p>Hi User,</p>
      <p>Thank you for joining us! We're excited to have you.</p>
    `;
    await this.send("Welcome to the plantV famliy", message);
  }

async sendPasswordReset(otp) {
  const message = `
    <h1>Password Reset Request</h1>
    <p>Hi ${this.firstName},</p>
    <p>We received a request to reset your password. Use the OTP below to reset it:</p>
    <h2>${otp}</h2>
    <p>This OTP is valid for 10 minutes.</p>
  `;
  await this.send(
    "Your Password Reset OTP (Valid for 10 minutes)",
    message
  );
}
  async sendOtp(otp) {
    const message = `
    <h4>Your otp for email verification is <b>${otp}</b></h4>
  `;
    await this.send(
      "Your OTP for email verification. (Valid for 5 minutes)",
      message
    );
  }
};

export default Email;