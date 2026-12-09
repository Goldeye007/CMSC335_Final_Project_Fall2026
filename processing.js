"use strict";

const lowerCaseLetters = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n", "o", "p", "q", "r", "s", "t", "u", "v", "w", "x", "y", "z"];
const upperCaseLetters = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"];
const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const specialCharacters = ["!", "@", "#", "$", "%", "^", "&", "(", ")", "?", "~", "-", "_"];

const weakList = [...lowerCaseLetters, ...digits];
const strongList = [...lowerCaseLetters, ...upperCaseLetters, ...digits, ...specialCharacters];

// Check for 2 arguments.
if (process.argv.length != 3) {
  process.stdout.write(`Usage processing.js <port_number>`);
  process.exit(1);
}

const portNumber = Number(process.argv[2]);
const express = require("express");
const app = express();
const bodyParser = require("body-parser");
const path = require("node:path");

process.stdin.setEncoding("utf8");

// Command line interpreter.
console.log(`Web server currently running at http://localhost:${portNumber}`);
console.log("Stop to shutdown the server");
const prompt = ">: ";
process.stdout.write(prompt);
process.stdin.on('readable', () => {
    const cmdInput = process.stdin.read();
    if (cmdInput !== null) {
        const command = cmdInput.trim();
        if (command === "stop") {
            console.log("Shutting down the server"); 
            process.exit(0);
        } else {
            console.log(`Invalid command: ${command}`);
        }

        process.stdout.write(prompt);
        process.stdin.resume();
    }
});

// Set the view engine.
app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: false }));
app.set("views", path.resolve(__dirname, "templates"));
app.listen(portNumber);

// Render the home page (home.ejs).
app.get("/", (request, response) => {
    const variables = {
        port: portNumber
    }
    
    response.render("home", variables);
});

app.post("/result", async (request, response) => {
    let {length, strength} = request.body;
    let password = "";

    if (strength === "Weak") {
        password = generateWeakPassWord(Number(length));
    } else if (strength === "Strong") {
        password = generateStrongPassWord(Number(length));
    }

    const variables = {
        password: password 
    }

    response.render("result", variables);
});

// Generates and returns a weak password of specified length.
// A weak password can include lower case letters and numbers.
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
    if (lowerChars == 0) {
        generatedPassword += `${lowerCaseLetters[Math.floor(Math.random() * lowerCaseLetters.length)]}`;
    } else if (upperChars == 0) {
        generatedPassword += `${upperCaseLetters[Math.floor(Math.random() * upperCaseLetters.length)]}`;
    } else if (nums == 0) {
        generatedPassword += `${digits[Math.floor(Math.random() * digits.length)]}`;
    } else if (specialChars == 0) {
        generatedPassword += `${specialCharacters[Math.floor(Math.random() * specialCharacters.length)]}`;
    }

    // Adds any additional characters needed to meet the length requirement.
    while (generatedPassword.length < length) {
        generatedPassword += `${strongList[Math.floor(Math.random() * strongList.length)]}`
    }

    return generatedPassword;
}