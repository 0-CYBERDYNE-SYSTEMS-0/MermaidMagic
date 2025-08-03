# Getting Started with MermaidMagic

Welcome to MermaidMagic! This guide will help you get up and running with the AI-powered diagram editor in just a few minutes.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (version 18 or higher)
- **npm** or **yarn** package manager
- **PostgreSQL** database (local or cloud)
- **OpenAI API Key** (for AI features)

## Quick Installation

### 1. Clone the Repository

```bash
git clone https://github.com/username/mermaidmagic.git
cd mermaidmagic
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Add your configuration:

```env
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/mermaidmagic

# OpenAI Configuration
OPENAI_API_KEY=your-openai-api-key-here

# Application Configuration
NODE_ENV=development
PORT=3000
```

### 4. Database Setup

Initialize your PostgreSQL database:

```bash
# Push the database schema
npm run db:push
```

### 5. Start the Development Server

```bash
npm run dev
```

Your application will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000

## First Steps

### Creating Your First Diagram

1. **Open the Editor**: Navigate to http://localhost:5173
2. **Use the AI Assistant**: Click the AI button and enter: "Create a flowchart for user login process"
3. **Watch the Magic**: The AI will generate Mermaid syntax automatically
4. **Edit and Customize**: Modify the generated code in the Monaco editor
5. **Save Your Work**: Click the save button to store your diagram

### Understanding the Interface

#### Monaco Editor (Left Panel)
- Syntax highlighting for Mermaid diagrams
- Auto-completion and error detection
- Full keyboard shortcuts support
- Customizable themes (dark/light)

#### Preview Panel (Right Panel)
- Real-time diagram rendering
- Automatic updates as you type
- Export functionality (PNG, SVG)
- Zoom and pan controls

#### AI Assistant
- Natural language to diagram conversion
- Context-aware suggestions
- Multiple diagram types support
- Error correction and optimization

## Basic Usage Examples

### Flowchart
```mermaid
graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Action 1]
    B -->|No| D[Action 2]
    C --> E[End]
    D --> E
```

### Sequence Diagram
```mermaid
sequenceDiagram
    participant A as Alice
    participant B as Bob
    A->>B: Hello Bob
    B-->>A: Hello Alice
```

### Class Diagram
```mermaid
classDiagram
    class User {
        +String name
        +String email
        +login()
        +logout()
    }
```

## AI Assistant Usage

The AI assistant understands natural language prompts. Here are some examples:

### Simple Prompts
- "Create a flowchart for ordering pizza"
- "Show me a sequence diagram for API authentication"
- "Generate a class diagram for an e-commerce system"

### Advanced Prompts
- "Create a flowchart showing the CI/CD pipeline with testing, building, and deployment stages"
- "Design a sequence diagram for a microservices architecture with authentication service"
- "Generate an ER diagram for a blog system with users, posts, and comments"

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+S` / `Cmd+S` | Save diagram |
| `Ctrl+N` / `Cmd+N` | New diagram |
| `Ctrl+Z` / `Cmd+Z` | Undo |
| `Ctrl+Y` / `Cmd+Y` | Redo |
| `Ctrl+F` / `Cmd+F` | Find and replace |
| `F1` | Command palette |
| `Ctrl+/` / `Cmd+/` | Toggle comments |

## Troubleshooting

### Common Issues

#### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution**: Ensure PostgreSQL is running and the DATABASE_URL is correct.

#### OpenAI API Error
```
Error: Invalid API key provided
```
**Solution**: Check that your OPENAI_API_KEY is valid and has sufficient credits.

#### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
```
**Solution**: Stop any existing processes on port 3000 or change the PORT in your .env file.

### Debug Mode

Enable debug logging by setting:
```env
DEBUG=mermaidmagic:*
NODE_ENV=development
```

### Getting Help

- **Documentation**: Check the [Architecture Guide](../ARCH.md)
- **Issues**: Report bugs on [GitHub Issues](https://github.com/username/mermaidmagic/issues)
- **Discord**: Join our [community Discord](https://discord.gg/mermaidmagic)

## Next Steps

Once you have MermaidMagic running:

1. **Explore Examples**: Check out the example diagrams in the app
2. **Customize Themes**: Modify the theme settings for your preference
3. **API Integration**: Learn about the REST API in our [API Reference](api-reference.md)
4. **Deploy**: Follow our [Deployment Guide](deployment.md) to deploy to production
5. **Contribute**: Read our [Contributing Guide](../CONTRIBUTING.md) to help improve MermaidMagic

## Performance Tips

### For Better Performance
- Use a fast SSD for database storage
- Allocate at least 2GB RAM for the Node.js process
- Enable database connection pooling for production
- Use a CDN for static assets in production

### Editor Performance
- Close unused browser tabs when working with large diagrams
- Use the latest version of Chrome or Firefox for best Monaco Editor performance
- Enable hardware acceleration in your browser settings

---

Congratulations! You're now ready to create amazing diagrams with MermaidMagic. Happy diagramming! 🎉