# Internship Board API

A beginner-friendly REST API for managing internship listings. Built with **Node.js + Express** and a small JSON file store so it runs without a database server. SQLite-compatible schema and seed SQL are included as requested for database practice.

## Requirements
- Node.js 18 or newer
- npm

## Run locally
```bash
npm install
npm start
```
Open `http://localhost:3000` or check `http://localhost:3000/api/health`.

## API endpoints
| Method | Route | Description |
|---|---|---|
| GET | `/api/internships` | List all internships |
| GET | `/api/internships/:id` | Get one internship |
| POST | `/api/internships` | Create an internship |
| PUT | `/api/internships/:id` | Update an internship |
| DELETE | `/api/internships/:id` | Delete an internship |
| GET | `/api/health` | Health check |

Filtering examples:
- `/api/internships?domain=Technology`
- `/api/internships?status=open`
- `/api/internships?search=design`

See [`docs/API.md`](docs/API.md) for the full request/response contract, sample JSON, validation and status codes.

## Project structure
```
internship-board-api/
├── src/server.js
├── data/
│   ├── internships.json
│   ├── seed.json
│   ├── schema.sql
│   └── seed.sql
├── docs/API.md
├── package.json
└── README.md
```

## Data model
`id`, `title`, `company`, `domain`, `location`, `duration`, `stipend`, `description`, `status`.

The starter listings are fictional examples. The API persists changes in `data/internships.json`. The SQL files provide a SQLite-compatible relational schema and matching sample records for database setup/testing.

## Quick test with curl
List:
```bash
curl http://localhost:3000/api/internships
```
Detail:
```bash
curl http://localhost:3000/api/internships/1
```
Create:
```bash
curl -X POST http://localhost:3000/api/internships -H "Content-Type: application/json" -d '{"title":"Backend Intern","company":"Example Labs","domain":"Technology","location":"Remote","duration":"3 months","stipend":12000,"description":"Learn backend APIs."}'
```
Update:
```bash
curl -X PUT http://localhost:3000/api/internships/1 -H "Content-Type: application/json" -d '{"stipend":14000}'
```
Delete:
```bash
curl -X DELETE http://localhost:3000/api/internships/1
```

## Deploy / share
This is a backend API, so GitHub Pages cannot run the API server. Push this project to a public GitHub repository, then deploy the Node service on a Node-compatible host such as Render. Set the start command to `npm start`. Add the resulting deployed service URL to your submission. Hosting providers and free-tier terms can change; check current provider instructions before deploying.

## GitHub upload
1. Create a public repository named `internship-board-api`.
2. Upload the **contents** of this folder (not the ZIP file).
3. Commit the files to the `main` branch.
4. Submit the public repository URL as the proof link, or submit the deployed API URL if the task requires a running endpoint.
