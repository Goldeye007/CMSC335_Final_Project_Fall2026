const mongoose = require("mongoose");

const passwordEntrySchema = new mongoose.Schema({
    username: {
        type: String,
        required: true
    },

    password: {
        type: String,
        required: true
    },
    strength: {
        type: String,
        required: true
    },

    timeGenerated: {
        type: String,
        required: true
    },

    qrURI: {
        type: String,
        required: true
    },
});

const PasswordEntry = mongoose.model("PasswordEntry", passwordEntrySchema);
module.exports = PasswordEntry;