require("dotenv").config();

const Config = {
  authPoint: "http://4.224.186.213/evaluation-service/auth",
  logPoint: "http://4.224.186.213/evaluation-service/logs",
};

const validInputs = {
  stackOptions: ["backend", "frontend"],
  logLevels: ["debug", "info", "warn", "error", "fatal"],
  serverPackages: ["cache", "controller", "cron_job", "db", "domain", "handler", "repository", "route", "service"],
  clientPackages: ["api", "component", "hook", "page", "style"],
  commonPackages: ["auth", "config", "middleware", "utils"],
};

let authToken = null;

async function fetchAccessToken() {
  if (authToken) return authToken;

  const credentialsReq = {
    email: process.env.Email,
    name: process.env.Name,
    rollNo: process.env.RollNo,
    accessCode: process.env.AccessCode,
    clientID: process.env.ClientID,
    clientSecret: process.env.ClientSecret,
  };

  const res = await fetch(Config.authPoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentialsReq),
  });

  const result = await res.json();

  if (result.access_token) {
    authToken = result.access_token;
    return authToken;
  } else {
    throw new Error("Could not get token. Try Again");
  }
} // ← fetchAccessToken closes HERE

function checkField(field, value, allowed) {
  if (!allowed.includes(value)) {
    throw new Error(`Invalid ${field}: "${value}"`);
  }
}

function verifyPackage(stack, pkg) {
  const packageMap = {
    backend: validInputs.serverPackages.concat(validInputs.commonPackages),
    frontend: validInputs.clientPackages.concat(validInputs.commonPackages),
  };

  if (!packageMap[stack].includes(pkg)) {
    throw new Error(`Package "${pkg}" does not belong to ${stack} stack`);
  }
}

async function log(stack, level, pkg, message) {
  checkField("stack", stack, validInputs.stackOptions);
  checkField("level", level, validInputs.logLevels);
  checkField("package", pkg, [
    ...validInputs.serverPackages,
    ...validInputs.clientPackages,
    ...validInputs.commonPackages,
  ]);
  verifyPackage(stack, pkg);

  try {
    const token = await fetchAccessToken();

    const res = await fetch(Config.logPoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ stack, level, package: pkg, message }),
    });

    const result = await res.json();
    console.log(`[${level.toUpperCase()}] ${pkg}: ${message}`);
    return result;

  } catch (err) {
    console.error("[Logger Failed]", err.message);
    return null;
  }
}

module.exports = { log };