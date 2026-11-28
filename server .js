const express = require("express");
const fs = require("node:fs");
const path = require("node:path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "..", "data", "internships.json");

app.use(express.json({ limit: "100kb" }));

// Read and write the small JSON data file used by this beginner project.
function readInternships() {
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}
function saveInternships(records) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(records, null, 2) + "\n");
}
function sendError(res, status, code, message, details) {
  return res.status(status).json({
    success: false,
    error: { code, message, ...(details ? { details } : {}) }
  });
}
function validateInternship(body, partial = false) {
  const required = ["title", "company", "domain", "location", "duration", "stipend", "description"];
  const errors = [];
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return ["Request body must be a JSON object."];
  }
  if (!partial) {
    for (const key of required) {
      if (body[key] === undefined || body[key] === null || body[key] === "") {
        errors.push(`${key} is required.`);
      }
    }
  }
  for (const key of ["title", "company", "domain", "location", "duration", "description"]) {
    if (body[key] !== undefined && (typeof body[key] !== "string" || !body[key].trim())) {
      errors.push(`${key} must be a non-empty string.`);
    }
  }
  if (body.stipend !== undefined && (!Number.isFinite(body.stipend) || body.stipend < 0)) {
    errors.push("stipend must be a non-negative number.");
  }
  if (body.status !== undefined && !["open", "closed"].includes(body.status)) {
    errors.push('status must be either "open" or "closed".');
  }
  return errors;
}

app.get("/", (req, res) => res.json({
  success: true,
  message: "Welcome to the Internship Board API.",
  docs: "/api-docs",
  endpoints: ["/api/internships", "/api/internships/:id"]
}));

app.get("/api/health", (req, res) => res.json({
  success: true, data: { status: "ok" }
}));

// LIST: supports optional ?domain=Technology and ?status=open filters.
app.get("/api/internships", (req, res) => {
  let records = readInternships();
  const { domain, status, search } = req.query;
  if (domain) records = records.filter(x => x.domain.toLowerCase() === String(domain).toLowerCase());
  if (status) records = records.filter(x => x.status === status);
  if (search) {
    const term = String(search).toLowerCase();
    records = records.filter(x => [x.title, x.company, x.domain, x.description]
      .some(value => value.toLowerCase().includes(term)));
  }
  return res.json({
    success: true,
    data: records,
    meta: { total: records.length, filters: { domain: domain || null, status: status || null, search: search || null } }
  });
});

// DETAIL: fetch one internship by numeric ID.
app.get("/api/internships/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return sendError(res, 400, "INVALID_ID", "ID must be a positive integer.");
  const item = readInternships().find(x => x.id === id);
  if (!item) return sendError(res, 404, "NOT_FOUND", `Internship with ID ${id} was not found.`);
  return res.json({ success: true, data: item });
});

// CREATE: create a new internship.
app.post("/api/internships", (req, res) => {
  const errors = validateInternship(req.body);
  if (errors.length) return sendError(res, 400, "VALIDATION_ERROR", "Please correct the submitted fields.", errors);
  const records = readInternships();
  const newItem = {
    id: records.length ? Math.max(...records.map(x => x.id)) + 1 : 1,
    title: req.body.title.trim(),
    company: req.body.company.trim(),
    domain: req.body.domain.trim(),
    location: req.body.location.trim(),
    duration: req.body.duration.trim(),
    stipend: req.body.stipend,
    description: req.body.description.trim(),
    status: req.body.status || "open"
  };
  records.push(newItem);
  saveInternships(records);
  return res.status(201).json({ success: true, data: newItem });
});

// UPDATE: replace supplied fields while retaining other values (partial update).
app.put("/api/internships/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return sendError(res, 400, "INVALID_ID", "ID must be a positive integer.");
  const errors = validateInternship(req.body, true);
  if (errors.length) return sendError(res, 400, "VALIDATION_ERROR", "Please correct the submitted fields.", errors);
  const records = readInternships();
  const index = records.findIndex(x => x.id === id);
  if (index === -1) return sendError(res, 404, "NOT_FOUND", `Internship with ID ${id} was not found.`);
  const allowed = ["title", "company", "domain", "location", "duration", "stipend", "description", "status"];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  for (const key of Object.keys(updates)) {
    if (typeof updates[key] === "string") updates[key] = updates[key].trim();
  }
  records[index] = { ...records[index], ...updates, id };
  saveInternships(records);
  return res.json({ success: true, data: records[index] });
});

// DELETE: remove an internship.
app.delete("/api/internships/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return sendError(res, 400, "INVALID_ID", "ID must be a positive integer.");
  const records = readInternships();
  const index = records.findIndex(x => x.id === id);
  if (index === -1) return sendError(res, 404, "NOT_FOUND", `Internship with ID ${id} was not found.`);
  const [deleted] = records.splice(index, 1);
  saveInternships(records);
  return res.json({ success: true, data: deleted, message: "Internship deleted successfully." });
});

// Consistent response for unknown routes and malformed JSON.
app.use((req, res) => sendError(res, 404, "ROUTE_NOT_FOUND", "This API route does not exist."));
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return sendError(res, 400, "INVALID_JSON", "Request body contains invalid JSON.");
  }
  console.error(err);
  return sendError(res, 500, "INTERNAL_ERROR", "An unexpected server error occurred.");
});

app.listen(PORT, () => console.log(`Internship Board API running at http://localhost:${PORT}`));
