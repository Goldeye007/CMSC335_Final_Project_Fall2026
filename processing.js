"use strict";

// // Check for 2 arguments.
// if (process.argv.length != 3) {
//   process.stdout.write(`Usage processing.js <port_number>`);
//   process.exit(1);
// }

require("dotenv").config(
    {
        // path: path.resolve(__dirname, ".env"),
        quiet: true
    }
);
const express = require("express");
const app = express();
const bodyParser = require("body-parser");
const path = require("node:path");
const mongoose = require("mongoose")

mongoose.connect(process.env.MONGO_CONNECTION_STRING || "")
    .then(() => console.log("Connected Correctly to MongoDB"))
    .catch((err) => console.error(err))


process.stdin.setEncoding("utf8");

const passwordRoutes = require("./routes/passwordRoutes");
const portNumber = process.env.PORT || Number(process.argv[2]) || 3000;

// Command line interpreter.
console.log(`Web server currently running at http://localhost:${portNumber}`);
console.log("stop to shutdown the server");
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
app.get("/style.css", (request, response) => {
    response.sendFile(path.resolve(__dirname, "style.css"));
});
app.use("/", passwordRoutes)

app.listen(portNumber);





