require("dotenv").config({ path: "../.env" });
const { log } = require("../src/logger");

async function checkTest(){
    console.log("Running logger test....\n");

    await log("backend", "error", "handler", "age field got string but expected number");
    await log("backend", "fatal", "db", "Unable to connect to database");
    await log("backend", "info", "service", "New user registered with id 101");
    await log("backend", "warn", "cache", "Cache memory usage above 90 percent");
    await log("backend", "debug", "route", "POST /api/login request received");

    console.log("\nAll tests run successfully");
}
checkTest();