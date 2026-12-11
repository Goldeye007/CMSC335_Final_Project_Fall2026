"use strict";

const express = require("express")
const router = express.Router();
const PasswordEntry = require("../models/PasswordEntry.js")

const lowerCaseLetters = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n", "o", "p", "q", "r", "s", "t", "u", "v", "w", "x", "y", "z"];
const upperCaseLetters = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"];
const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const specialCharacters = ["!", "@", "#", "$", "%", "^", "&", "(", ")", "?", "~", "-", "_"];

const weakList = [...lowerCaseLetters, ...digits];
const strongList = [...lowerCaseLetters, ...upperCaseLetters, ...digits, ...specialCharacters];

// Render the home page (home.ejs).
router.get("/", (request, response) => {
    response.render("home");
});

router.post("/result", async (request, response) => {
    let {length, strength, username} = request.body;
    let password = "";

    if (strength === "Weak") {
        password = generateWeakPassWord(Number(length));
    } else if (strength === "Strong") {
        password = generateStrongPassWord(Number(length));
    }

    //Place to put the time API
    let timeGenerated = "Not Avaliable"
    try {
        const apiResponse = await fetch("https://timeapi.io/api/time/current/zone?timeZone=America/New_York")
        const timeJSON = await apiResponse.json()
        timeGenerated = `${timeJSON.date} at ${timeJSON.time} in ${timeJSON.timeZone}`;
    } catch (error) {
        console.error(`Time API error: ${error}`)
    }

    //Place to put QR code API
    let qrURI = undefined;
    try {
        const urlQR = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(password)}`
        const responseQR = await fetch(urlQR);
        if (responseQR.ok) {
            const arrayBuffer = await responseQR.arrayBuffer();
            const base64Image = Buffer.from(arrayBuffer).toString("base64");
            qrURI = `data:image/png;base64,${base64Image}`;
        }
    } catch (error) {
        console.error("QR API error: ", error);
    }

    const variables = {
        password: password, 
        timeGenerated: timeGenerated,
        qrURI: qrURI,
        username: username
    }

    // Check for if the user put in anything for the username
    const usernameClean = username ? username.trim() : "";

    if(usernameClean.length > 0) {
        await PasswordEntry.create({
            username: usernameClean,
            password: password,
            strength: strength,
            timeGenerated: timeGenerated,
            qrURI: qrURI
        })
    }

    response.render("result", variables);
});

//Get method for the lookup page, allows for searching and looking on the same page
router.get("/lookup", async (request,response) => {
    const searchUsername = typeof request.query.searchUsername === "string" ? request.query.searchUsername.trim() : "";
    // @ts-ignore
    let passwords = [];

    if (searchUsername.length > 0) {
        passwords = await PasswordEntry.find({
            username: { $regex: `^${searchUsername}$`, $options: "i"}
        });
    }

    const variables = {
        searchUsername: searchUsername,
        // @ts-ignore
        passwords: passwords
    }

    response.render("lookup", variables)
})


// Generates and returns a weak password of specified length.
// A weak password can include lower case letters and numbers.
// @ts-ignore
function generateWeakPassWord(length) {
    let generatedPassword = "";
    
    // Continously adding character to generatedPassword.
    while (generatedPassword.length < length) {
        let n = Math.floor(Math.random() * weakList.length);
        generatedPassword += `${weakList[n]}`;
    }

    return generatedPassword;
}

// Generates and returns a strong password of specified length.
// A strong password can include lower and upper case letters, numbers, and special characters.
// The password contains at least one of each character type.
// @ts-ignore
function generateStrongPassWord(length) {
    // Variables counting the number of each type of characters in generatedPassword.
    let lowerChars = 0;
    let upperChars = 0;
    let nums = 0;
    let specialChars = 0;

    let generatedPassword = "";

    // Continously adding character to generatedPassword until it's 3 characters less than needed.
    while (generatedPassword.length < (length - 3)) {
        let i = generatedPassword.length;
        let n = Math.floor(Math.random() * strongList.length);
        generatedPassword += `${strongList[n]}`;

        let char = generatedPassword.charAt(i);
        if (lowerCaseLetters.indexOf(char) != -1) {
            lowerChars++;
        } else if (upperCaseLetters.indexOf(char) != -1) {
            upperChars++;
        } else if (digits.indexOf(Number(char)) != -1) {
            nums++;
        } else if (specialCharacters.indexOf(char) != -1) {
            specialChars++;
        }
    }

    // Adds one character of a character types if such character type weren't found in generatedPassword.
    // CHANGED BY RYAN: switched them to ifs so that it does for all of them if it's missing for all of them 
    if (lowerChars == 0) {
        generatedPassword += `${lowerCaseLetters[Math.floor(Math.random() * lowerCaseLetters.length)]}`;
    }
    if (upperChars == 0) {
        generatedPassword += `${upperCaseLetters[Math.floor(Math.random() * upperCaseLetters.length)]}`;
    }
    if (nums == 0) {
        generatedPassword += `${digits[Math.floor(Math.random() * digits.length)]}`;
    } 
    if (specialChars == 0) {
        generatedPassword += `${specialCharacters[Math.floor(Math.random() * specialCharacters.length)]}`;
    }

    // Adds any additional characters needed to meet the length requirement.
    while (generatedPassword.length < length) {
        generatedPassword += `${strongList[Math.floor(Math.random() * strongList.length)]}`
    }

    return generatedPassword;
}

module.exports = router;