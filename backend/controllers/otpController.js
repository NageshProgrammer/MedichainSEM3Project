const twilio = require("twilio");

require("dotenv").config();

// Environment variables from your .env file
const {
  TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN,
  TWILIO_VERIFY_SERVICE_SID,
} = process.env;

// Initialize Twilio client
const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);

/**
 * @desc Send an OTP to a phone number using Twilio Verify.
 * @param {string} phoneNumber - The recipient's phone number in E.164 format.
 */
exports.sendOTP = async (phoneNumber) => {
  try {
    if (!phoneNumber) {
      throw new Error("Phone number is required");
    }

    const verification = await client.verify.v2
      .services(TWILIO_VERIFY_SERVICE_SID)
      .verifications.create({ to: phoneNumber, channel: "sms" });

    console.log(`OTP sent to ${phoneNumber}. Status: ${verification.status}`);
    return verification;
  } catch (error) {
    console.error("Error sending OTP:", error);
    throw new Error(
      "Failed to send OTP. Please check the phone number and Twilio configuration."
    );
  }
};

/**
 * @desc Verify an OTP received by a user.
 * @param {string} phoneNumber - The user's phone number in E.164 format.
 * @param {string} code - The OTP entered by the user.
 */
exports.verifyOTP = async (phoneNumber, code) => {
  try {
    const verificationCheck = await client.verify.v2
      .services(TWILIO_VERIFY_SERVICE_SID)
      .verificationChecks.create({ to: phoneNumber, code: code });

    console.log(
      `Verification status for ${phoneNumber}: ${verificationCheck.status}`
    );
    return verificationCheck;
  } catch (error) {
    console.error("Error verifying OTP:", error);
    throw new Error("Failed to verify OTP. Invalid code or phone number.");
  }
};