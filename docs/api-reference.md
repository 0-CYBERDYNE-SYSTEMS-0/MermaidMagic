# API Reference

This document provides comprehensive information about the MermaidMagic REST API endpoints, request/response formats, and usage examples.

## Base URL

```
Development: http://localhost:3000/api
Production: https://your-domain.com/api
```

## Authentication

Currently, the API does not require authentication. Future versions will include JWT-based authentication.

## Error Handling

All API endpoints return consistent error responses:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid diagram content",
    "details": {
      "field": "content",
      "reason": "Content cannot be empty"
    }
  }
}
```

### Error Codes

| Code | Description | HTTP Status |
|------|-------------|-------------|
| `VALIDATION_ERROR` | Request validation failed | 400 |
| `NOT_FOUND` | Resource not found | 404 |
| `SERVER_ERROR` | Internal server error | 500 |
| `AI_SERVICE_ERROR` | OpenAI API error | 502 |
| `DATABASE_ERROR` | Database operation failed | 500 |

## Endpoints

### Diagrams

#### List All Diagrams

```http
GET /api/diagrams
```

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | number | 20 | Number of diagrams to return (max 100) |
| `offset` | number | 0 | Number of diagrams to skip |
| `sort` | string | `lastModified` | Sort field (`title`, `lastModified`, `createdAt`) |
| `order` | string | `desc` | Sort order (`asc`, `desc`) |

**Example Request:**
```bash
curl -X GET "http://localhost:3000/api/diagrams?limit=10&sort=title&order=asc"
```

**Response:**
```json
{
  "diagrams": [
    {
      "id": 1,
      "title": "User Authentication Flow",
      "content": "graph TD\n    A[Start] --> B[Login]",
      "lastModified": "2024-01-15T10:30:00Z",
      "createdAt": "2024-01-10T09:00:00Z"
    }
  ],
  "pagination": {
    "total": 25,
    "limit": 10,
    "offset": 0,
    "hasMore": true
  }
}
```

#### Get Diagram by ID

```http
GET /api/diagrams/:id
```

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | number | Diagram ID |

**Example Request:**
```bash
curl -X GET "http://localhost:3000/api/diagrams/1"
```

**Response:**
```json
{
  "id": 1,
  "title": "User Authentication Flow",
  "content": "graph TD\n    A[Start] --> B[Login]\n    B --> C{Valid?}\n    C -->|Yes| D[Dashboard]\n    C -->|No| E[Error]",
  "lastModified": "2024-01-15T10:30:00Z",
  "createdAt": "2024-01-10T09:00:00Z"
}
```

#### Create New Diagram

```http
POST /api/diagrams
```

**Request Body:**
```json
{
  "title": "My New Diagram",
  "content": "graph TD\n    A --> B"
}
```

**Validation Rules:**
- `title`: Required, 1-255 characters
- `content`: Required, 1-50,000 characters, valid Mermaid syntax

**Example Request:**
```bash
curl -X POST "http://localhost:3000/api/diagrams" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Simple Flowchart",
    "content": "graph TD\n    A[Start] --> B[Process] --> C[End]"
  }'
```

**Response:**
```json
{
  "id": 2,
  "title": "Simple Flowchart",
  "content": "graph TD\n    A[Start] --> B[Process] --> C[End]",
  "lastModified": "2024-01-15T11:00:00Z",
  "createdAt": "2024-01-15T11:00:00Z"
}
```

#### Update Diagram

```http
PUT /api/diagrams/:id
```

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | number | Diagram ID |

**Request Body:**
```json
{
  "title": "Updated Diagram Title",
  "content": "graph TD\n    A --> B --> C"
}
```

**Example Request:**
```bash
curl -X PUT "http://localhost:3000/api/diagrams/1" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Authentication Flow",
    "content": "graph TD\n    A[Login] --> B{2FA?}\n    B -->|Yes| C[Verify]\n    B -->|No| D[Dashboard]"
  }'
```

**Response:**
```json
{
  "id": 1,
  "title": "Updated Authentication Flow",
  "content": "graph TD\n    A[Login] --> B{2FA?}\n    B -->|Yes| C[Verify]\n    B -->|No| D[Dashboard]",
  "lastModified": "2024-01-15T11:15:00Z",
  "createdAt": "2024-01-10T09:00:00Z"
}
```

#### Delete Diagram

```http
DELETE /api/diagrams/:id
```

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | number | Diagram ID |

**Example Request:**
```bash
curl -X DELETE "http://localhost:3000/api/diagrams/1"
```

**Response:**
```json
{
  "success": true,
  "message": "Diagram deleted successfully"
}
```

### AI Assistant

#### Generate Diagram

```http
POST /api/ai/assist
```

Generate a Mermaid diagram from natural language description.

**Request Body:**
```json
{
  "prompt": "Create a flowchart for user registration process",
  "context": "web application",
  "diagramType": "flowchart"
}
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `prompt` | string | Yes | Natural language description |
| `context` | string | No | Additional context for generation |
| `diagramType` | string | No | Preferred diagram type |

**Supported Diagram Types:**
- `flowchart` - Flowcharts and process diagrams
- `sequence` - Sequence diagrams
- `class` - Class and object diagrams
- `er` - Entity relationship diagrams
- `state` - State diagrams
- `journey` - User journey maps

**Example Request:**
```bash
curl -X POST "http://localhost:3000/api/ai/assist" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Create a sequence diagram for user authentication with OAuth",
    "context": "web application with third-party login",
    "diagramType": "sequence"
  }'
```

**Response:**
```json
{
  "success": true,
  "content": "sequenceDiagram\n    participant User\n    participant App\n    participant OAuth\n    \n    User->>App: Click Login\n    App->>OAuth: Redirect to Provider\n    OAuth->>User: Show Login Form\n    User->>OAuth: Enter Credentials\n    OAuth->>App: Return Auth Code\n    App->>OAuth: Exchange for Token\n    OAuth->>App: Return Access Token\n    App->>User: Login Success",
  "metadata": {
    "model": "gpt-3.5-turbo",
    "tokens": 150,
    "processingTime": 1200
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "AI_SERVICE_ERROR",
    "message": "Failed to generate diagram",
    "details": {
      "reason": "OpenAI API rate limit exceeded",
      "retryAfter": 60
    }
  }
}
```

## Rate Limiting

API endpoints are rate-limited to ensure fair usage:

| Endpoint | Limit | Window |
|----------|-------|--------|
| `GET /api/diagrams` | 100 requests | 15 minutes |
| `POST /api/diagrams` | 20 requests | 15 minutes |
| `PUT /api/diagrams/:id` | 20 requests | 15 minutes |
| `DELETE /api/diagrams/:id` | 10 requests | 15 minutes |
| `POST /api/ai/assist` | 10 requests | 15 minutes |

Rate limit headers are included in responses:

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 99
X-RateLimit-Reset: 1642694400
```

## SDK Examples

### JavaScript/TypeScript

```typescript
class MermaidMagicAPI {
  private baseURL: string
  
  constructor(baseURL: string = 'http://localhost:3000/api') {
    this.baseURL = baseURL
  }
  
  async getDiagrams(params?: {
    limit?: number
    offset?: number
    sort?: string
    order?: 'asc' | 'desc'
  }) {
    const query = new URLSearchParams(params as any)
    const response = await fetch(`${this.baseURL}/diagrams?${query}`)
    return response.json()
  }
  
  async createDiagram(diagram: { title: string; content: string }) {
    const response = await fetch(`${this.baseURL}/diagrams`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(diagram)
    })
    return response.json()
  }
  
  async generateDiagram(prompt: string, context?: string) {
    const response = await fetch(`${this.baseURL}/ai/assist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, context })
    })
    return response.json()
  }
}

// Usage
const api = new MermaidMagicAPI()

// Create a new diagram
const diagram = await api.createDiagram({
  title: 'API Flow',
  content: 'graph TD\n    A[Request] --> B[Process] --> C[Response]'
})

// Generate with AI
const aiDiagram = await api.generateDiagram(
  'Create a flowchart for order processing'
)
```

### Python

```python
import requests
from typing import Optional, Dict, Any

class MermaidMagicAPI:
    def __init__(self, base_url: str = "http://localhost:3000/api"):
        self.base_url = base_url
    
    def get_diagrams(self, limit: int = 20, offset: int = 0, 
                    sort: str = "lastModified", order: str = "desc") -> Dict[str, Any]:
        params = {
            "limit": limit,
            "offset": offset,
            "sort": sort,
            "order": order
        }
        response = requests.get(f"{self.base_url}/diagrams", params=params)
        return response.json()
    
    def create_diagram(self, title: str, content: str) -> Dict[str, Any]:
        data = {"title": title, "content": content}
        response = requests.post(f"{self.base_url}/diagrams", json=data)
        return response.json()
    
    def generate_diagram(self, prompt: str, context: Optional[str] = None) -> Dict[str, Any]:
        data = {"prompt": prompt}
        if context:
            data["context"] = context
        response = requests.post(f"{self.base_url}/ai/assist", json=data)
        return response.json()

# Usage
api = MermaidMagicAPI()

# Create diagram
diagram = api.create_diagram(
    title="Database Schema",
    content="erDiagram\n    USER ||--o{ ORDER : places"
)

# Generate with AI
ai_diagram = api.generate_diagram("Create an ER diagram for an e-commerce system")
```

## WebSocket API (Future)

Planned WebSocket endpoints for real-time collaboration:

```javascript
// Connect to WebSocket
const ws = new WebSocket('ws://localhost:3000/api/ws')

// Join diagram editing session
ws.send(JSON.stringify({
  type: 'join',
  diagramId: 123
}))

// Send content changes
ws.send(JSON.stringify({
  type: 'content_change',
  diagramId: 123,
  changes: [{
    start: 10,
    end: 15,
    text: 'newText'
  }]
}))

// Receive real-time updates
ws.onmessage = (event) => {
  const data = JSON.parse(event.data)
  switch(data.type) {
    case 'content_change':
      // Apply changes to editor
      break
    case 'user_joined':
      // Show user presence
      break
  }
}
```

## Testing

### Example Test Cases

```javascript
// API Integration Tests
describe('Diagrams API', () => {
  test('should create new diagram', async () => {
    const response = await request(app)
      .post('/api/diagrams')
      .send({
        title: 'Test Diagram',
        content: 'graph TD\n    A --> B'
      })
      .expect(201)
    
    expect(response.body.title).toBe('Test Diagram')
    expect(response.body.id).toBeGreaterThan(0)
  })
  
  test('should validate diagram content', async () => {
    await request(app)
      .post('/api/diagrams')
      .send({
        title: '',
        content: ''
      })
      .expect(400)
  })
})
```

---

For more examples and advanced usage, check out our [Getting Started Guide](getting-started.md) and [Architecture Documentation](../ARCH.md).