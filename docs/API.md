# InkSpace API Documentation

## Base URL

http://127.0.0.1:5000/api

## Content Type

application/json

## Health Check

GET /health

Returns the current backend server status.

## Register User

POST /auth/register

Request body:

```json
{
    "fullName": "Test Writer",
    "email": "writer@example.com",
    "password": "InkSpace@123"
}
```

Success status: 201 Created

## Login User

POST /auth/login

Request body:

```json
{
    "email": "writer@example.com",
    "password": "InkSpace@123"
}
```

Success status: 200 OK

Passwords are never included in successful API responses.

## Create Blog

POST /blogs

Request body:

```json
{
    "title": "My First Blog",
    "category": "Technology",
    "description": "An introduction to InkSpace.",
    "content": "InkSpace provides a modern and intuitive platform for writers to publish meaningful stories.",
    "authorId": "registered-user-id",
    "coverImage": "",
    "status": "Published"
}
```

Success status: 201 Created

## Save Draft

POST /blogs

Set the status field to Draft.

To update an existing draft, include its draftId
in the request body.

## Get Published Blogs

GET /blogs

Optional query parameters:

- category
- search

Examples:

GET /blogs?category=Technology

GET /blogs?search=InkSpace

## Get Individual Blog

GET /blogs/:id

Returns the requested published article.

## Get Author Stories

GET /blogs/author/:authorId

Returns drafts and published stories belonging to
the supplied author ID.

This endpoint is for local development only and does
not currently enforce secure authorization.

## HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Successful request |
| 201 | Successful creation or draft save |
| 400 | Invalid request |
| 401 | Invalid credentials |
| 404 | Resource not found |
| 409 | Duplicate account |
| 500 | Internal server error |

## Storage

Module 02 uses temporary in-memory storage.
Persistent database storage will be introduced
in Module 03.