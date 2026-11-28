# API reference

Base URL (local): `http://localhost:3000`

## Response contract

Successful response:
```json
{ "success": true, "data": { "id": 1 } }
```
List responses also include `meta.total` and the active filters.

Error response:
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Internship with ID 999 was not found."
  }
}
```

## Endpoints

| Method | Endpoint | Purpose | Success |
|---|---|---|---|
| GET | `/api/health` | Health check | 200 |
| GET | `/api/internships` | List internships | 200 |
| GET | `/api/internships/:id` | Get one internship | 200 |
| POST | `/api/internships` | Create internship | 201 |
| PUT | `/api/internships/:id` | Update supplied fields | 200 |
| DELETE | `/api/internships/:id` | Delete internship | 200 |

### List and filter
- `GET /api/internships?domain=Technology`
- `GET /api/internships?status=open`
- `GET /api/internships?search=design`

Filters can be combined.

### Create example
`POST /api/internships` with `Content-Type: application/json`:
```json
{
  "title": "Backend Developer Intern",
  "company": "Example Labs",
  "domain": "Technology",
  "location": "Remote",
  "duration": "3 months",
  "stipend": 12000,
  "description": "Help build APIs and learn backend development."
}
```

### Update example
`PUT /api/internships/1`:
```json
{ "stipend": 14000, "status": "closed" }
```
Only supplied, allowed fields are changed.

### Delete example
`DELETE /api/internships/1`

## Status codes and error codes
- `200 OK`: successful read, update or delete.
- `201 Created`: successful creation.
- `400 Bad Request`: invalid ID, invalid JSON or validation failure.
- `404 Not Found`: record or route does not exist.
- `500 Internal Server Error`: unexpected server failure.

Error codes: `INVALID_ID`, `INVALID_JSON`, `VALIDATION_ERROR`, `NOT_FOUND`, `ROUTE_NOT_FOUND`, `INTERNAL_ERROR`.

## Validation rules
- `title`, `company`, `domain`, `location`, `duration`, `description`: non-empty strings.
- `stipend`: number greater than or equal to zero.
- `status`: `open` or `closed`.
- Create requires all core fields. Update accepts any subset of allowed fields.
