const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    dateOfBirth: {
        type: String,
        required: true,
    },
    age: {
        type: Number,
        required: true,
    },
    phone: {
        type: String,
        required: true,
        unique: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    blockchainId: {
        type: String,
        required: true,
        unique: true,
    },
    isVerified: {
        type: Boolean,
        default: false,
    },
    bloodType: {
        type: String,
    },
    emergencyContact: {
        type: String,
    },
    address: {
        type: String,
    },
    medicalHistory: [{
        date: { type: String },
        type: { type: String },
        provider: { type: String },
        doctor: { type: String },
        status: { type: String },
    }],
    prescriptions: [{
        medicine: { type: String },
        dosage: { type: String },
        doctor: { type: String },
        date: { type: String },
    }],
    labReports: [{
        name: { type: String },
        link: { type: String },
        hash: { type: String },
    }],
    immunizations: [{
        vaccine: { type: String },
        date: { type: String },
    }],
    diagnosis: {
        type: String,
    },
    treatmentPlan: {
        type: String,
    },
    insuranceInfo: {
        policyNumber: { type: String },
        coverageDetails: { type: String },
        effectiveDate: { type: String },
        expirationDate: { type: String },
        claimStatus: { type: String },
    },
    claimHistory: [{
        date: { type: String },
        type: { type: String },
        provider: { type: String },
        doctor: { type: String },
        status: { type: String },
        amount: { type: String },
    }],
    lastUpdatedBy: {
        hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
        doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
        insuranceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Insurance' },
        timestamp: { type: Date, default: Date.now },
    },
}, {
    timestamps: true,
});

patientSchema.set('autoIndex', true); // ensures schema updates sync indexes


module.exports = mongoose.model('Patient', patientSchema);