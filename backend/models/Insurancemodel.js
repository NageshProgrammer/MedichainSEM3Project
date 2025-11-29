const mongoose = require('mongoose');

// Define the schema for the Insurance collection
const insuranceSchema = new mongoose.Schema({
    // companyName: The full name of the insurance company.
    // It's a required field to ensure all records are properly identified.
    companyName: {
        type: String,
        required: true,
    },
    // licenseNumber: The unique license number for the insurance company.
    // This is a critical field for regulatory compliance and uniqueness.
    licenseNumber: {
        type: String,
        required: true,
        unique: true,
    },
    // contactEmail: The primary contact email for the insurance company.
    // It must be unique and match a valid email format.
    contactEmail: {
        type: String,
        required: true,
        unique: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'],
    },
    // password: The hashed password for user authentication.
    // This field stores the secure hash of the password, not the plain text.
    password: {
        type: String,
        required: true,
    },
}, {
    // timestamps: Automatically adds 'createdAt' and 'updatedAt' fields to the document,
    // which helps in tracking when records were created and last modified.
    timestamps: true,
});

// Export the Insurance model
module.exports = mongoose.model('Insurance', insuranceSchema);
