# Contributing to MermaidMagic

Thank you for your interest in contributing to MermaidMagic! This guide will help you get started with contributing to our AI-powered diagram editor.

## 🎯 Ways to Contribute

### 🐛 Bug Reports
- Found a bug? Create an issue with detailed reproduction steps
- Include screenshots, error messages, and environment details
- Check existing issues to avoid duplicates

### 💡 Feature Requests
- Have an idea for a new feature? Open a discussion first
- Describe the use case and expected behavior
- Consider implementation complexity and user impact

### 🛠️ Code Contributions
- Fix bugs, implement features, or improve performance
- Follow our coding standards and best practices
- Write tests for new functionality
- Update documentation as needed

### 📚 Documentation
- Improve existing documentation
- Add examples and tutorials
- Fix typos and clarify confusing sections
- Translate documentation to other languages

### 🎨 Design & UX
- Improve user interface and experience
- Create mockups for new features
- Enhance accessibility
- Optimize for different screen sizes

## 🚀 Getting Started

### Development Setup

1. **Fork the Repository**
```bash
# Fork on GitHub, then clone your fork
git clone https://github.com/your-username/mermaidmagic.git
cd mermaidmagic
```

2. **Install Dependencies**
```bash
npm install
```

3. **Environment Setup**
```bash
cp .env.example .env
# Add your configuration (see getting-started.md)
```

4. **Start Development Server**
```bash
npm run dev
```

5. **Verify Setup**
- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- All tests pass: `npm test`

### Development Workflow

1. **Create a Branch**
```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/bug-description
```

2. **Make Changes**
   - Write clean, readable code
   - Follow existing patterns and conventions
   - Add tests for new functionality
   - Update documentation if needed

3. **Test Your Changes**
```bash
# Run all tests
npm test

# Run specific test suite
npm test -- --grep "component"

# Check TypeScript
npm run check

# Lint code
npm run lint
```

4. **Commit Changes**
```bash
# Stage your changes
git add .

# Commit with descriptive message
git commit -m "feat: add AI-powered diagram optimization"
```

5. **Push and Create PR**
```bash
git push origin feature/your-feature-name
# Create pull request on GitHub
```

## 📋 Coding Standards

### TypeScript Guidelines

**Use Strict Types**
```typescript
// Good
interface Diagram {
  id: number
  title: string
  content: string
  lastModified: Date
}

// Avoid
const diagram: any = { ... }
```

**Prefer Interfaces over Types**
```typescript
// Good
interface ApiResponse<T> {
  data: T
  status: 'success' | 'error'
  message?: string
}

// Use type for unions and primitives
type DiagramType = 'flowchart' | 'sequence' | 'class'
```

**Use Proper Error Handling**
```typescript
// Good
try {
  const result = await apiCall()
  return { success: true, data: result }
} catch (error) {
  logger.error('API call failed', error)
  return { success: false, error: error.message }
}
```

### React Component Guidelines

**Functional Components with Hooks**
```typescript
// Good
interface EditorProps {
  content: string
  onChange: (content: string) => void
  readOnly?: boolean
}

export const Editor: React.FC<EditorProps> = ({ 
  content, 
  onChange, 
  readOnly = false 
}) => {
  const [isLoading, setIsLoading] = useState(false)
  
  // Component logic here
  
  return (
    <div className="editor">
      {/* JSX here */}
    </div>
  )
}
```

**Custom Hooks for Logic**
```typescript
// Good - Extract complex logic into hooks
export const useDiagram = (id: string) => {
  const [diagram, setDiagram] = useState<Diagram | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  useEffect(() => {
    loadDiagram(id)
      .then(setDiagram)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])
  
  return { diagram, loading, error }
}
```

**Memoization for Performance**
```typescript
// Good - Memoize expensive calculations
const MermaidPreview = memo(({ content, theme }: PreviewProps) => {
  const renderedDiagram = useMemo(() => {
    return renderMermaidDiagram(content, theme)
  }, [content, theme])
  
  return <div>{renderedDiagram}</div>
})
```

### CSS and Styling

**Use Tailwind Classes**
```tsx
// Good
<button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
  Save Diagram
</button>

// Create reusable components for complex styling
const Button = ({ variant, children, ...props }) => (
  <button 
    className={cn(
      "px-4 py-2 rounded-md font-medium transition-colors",
      variant === "primary" && "bg-blue-600 text-white hover:bg-blue-700",
      variant === "secondary" && "bg-gray-200 text-gray-900 hover:bg-gray-300"
    )}
    {...props}
  >
    {children}
  </button>
)
```

### API Design Guidelines

**RESTful Endpoints**
```typescript
// Good
GET    /api/diagrams           // List diagrams
GET    /api/diagrams/:id       // Get specific diagram
POST   /api/diagrams           // Create diagram
PUT    /api/diagrams/:id       // Update diagram
DELETE /api/diagrams/:id       // Delete diagram

// Consistent response format
interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
}
```

**Input Validation**
```typescript
// Good - Use Zod for validation
const CreateDiagramSchema = z.object({
  title: z.string().min(1).max(255),
  content: z.string().min(1).max(50000),
})

export const createDiagram = async (req: Request, res: Response) => {
  try {
    const validatedData = CreateDiagramSchema.parse(req.body)
    // Process request...
  } catch (error) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request data',
        details: error.errors
      }
    })
  }
}
```

## 🧪 Testing Guidelines

### Unit Tests

**Test Components**
```typescript
// editor.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { Editor } from './editor'

describe('Editor Component', () => {
  test('renders with initial content', () => {
    render(<Editor content="graph TD\n A --> B" onChange={jest.fn()} />)
    expect(screen.getByRole('textbox')).toHaveValue('graph TD\n A --> B')
  })
  
  test('calls onChange when content changes', () => {
    const onChange = jest.fn()
    render(<Editor content="" onChange={onChange} />)
    
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'graph TD\n A --> B' }
    })
    
    expect(onChange).toHaveBeenCalledWith('graph TD\n A --> B')
  })
})
```

**Test Hooks**
```typescript
// use-diagram.test.ts
import { renderHook, waitFor } from '@testing-library/react'
import { useDiagram } from './use-diagram'

describe('useDiagram Hook', () => {
  test('loads diagram data', async () => {
    const { result } = renderHook(() => useDiagram('123'))
    
    expect(result.current.loading).toBe(true)
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false)
      expect(result.current.diagram).toBeTruthy()
    })
  })
})
```

### Integration Tests

**Test API Endpoints**
```typescript
// api.test.ts
import request from 'supertest'
import app from '../server'

describe('Diagrams API', () => {
  test('POST /api/diagrams creates new diagram', async () => {
    const response = await request(app)
      .post('/api/diagrams')
      .send({
        title: 'Test Diagram',
        content: 'graph TD\n A --> B'
      })
      .expect(201)
    
    expect(response.body.success).toBe(true)
    expect(response.body.data.title).toBe('Test Diagram')
  })
})
```

### E2E Tests

**Test User Workflows**
```typescript
// e2e/editor.spec.ts
import { test, expect } from '@playwright/test'

test('user can create and save diagram', async ({ page }) => {
  await page.goto('/')
  
  // Create new diagram
  await page.click('[data-testid="new-diagram"]')
  
  // Enter content in editor
  await page.fill('[data-testid="editor"]', 'graph TD\n A --> B')
  
  // Verify preview updates
  await expect(page.locator('[data-testid="preview"]')).toContainText('A')
  
  // Save diagram
  await page.fill('[data-testid="diagram-title"]', 'My Test Diagram')
  await page.click('[data-testid="save-button"]')
  
  // Verify success
  await expect(page.locator('[data-testid="success-message"]')).toBeVisible()
})
```

## 📖 Documentation Standards

### Code Documentation

**JSDoc Comments**
```typescript
/**
 * Renders a Mermaid diagram with the given content and theme
 * 
 * @param content - The Mermaid diagram syntax
 * @param theme - The theme to apply ('light' | 'dark')
 * @param options - Additional rendering options
 * @returns Promise that resolves to the rendered SVG element
 * 
 * @example
 * ```typescript
 * const svg = await renderMermaidDiagram(
 *   'graph TD\n A --> B', 
 *   'dark',
 *   { width: 800, height: 600 }
 * )
 * ```
 */
export async function renderMermaidDiagram(
  content: string,
  theme: 'light' | 'dark' = 'light',
  options: RenderOptions = {}
): Promise<SVGElement> {
  // Implementation...
}
```

### README Updates

When adding new features, update relevant documentation:

- Main README.md for major features
- API documentation for new endpoints
- Getting started guide for setup changes
- Architecture docs for structural changes

## 🔍 Code Review Process

### Before Submitting

**Self-Review Checklist**
- [ ] Code follows style guidelines
- [ ] All tests pass
- [ ] No console.log statements in production code
- [ ] Error handling is implemented
- [ ] Documentation is updated
- [ ] Performance impact is considered
- [ ] Security implications are addressed

### PR Description Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] E2E tests added/updated
- [ ] Manual testing completed

## Screenshots (if applicable)
Add screenshots for UI changes

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Tests pass
- [ ] Documentation updated
```

### Review Guidelines

**For Reviewers:**
- Be constructive and respectful
- Focus on code quality, not personal preferences
- Suggest improvements with explanations
- Approve when code meets standards
- Request changes if issues need fixing

**For Authors:**
- Respond to all feedback
- Ask questions if unclear
- Make requested changes promptly
- Update PR description if scope changes

## 🏷️ Commit Message Format

Use conventional commits for consistent history:

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples
```bash
feat(editor): add AI-powered diagram optimization
fix(api): handle database connection errors properly
docs(readme): update installation instructions
test(components): add unit tests for diagram preview
```

## 🎉 Recognition

### Contributors
All contributors are recognized in:
- GitHub contributors graph
- README.md contributors section
- Release notes for significant contributions

### Contribution Types
- 🐛 Bug fixes
- 💡 Feature implementations
- 📚 Documentation improvements
- 🎨 Design enhancements
- 🧪 Testing improvements
- 🔧 Infrastructure work

## 📞 Getting Help

### Communication Channels
- **GitHub Issues**: Bug reports and feature requests
- **GitHub Discussions**: General questions and ideas
- **Discord**: Real-time chat with maintainers and community
- **Email**: Direct contact for sensitive issues

### Mentorship Program
New contributors can request mentorship:
- Guided first contributions
- Code review assistance
- Architecture explanations
- Best practices training

## 📜 License

By contributing to MermaidMagic, you agree that your contributions will be licensed under the same license as the project (MIT License).

---

Thank you for contributing to MermaidMagic! Together, let's build the best AI-powered diagram editor. 🚀

**Questions?** Feel free to reach out through any of our communication channels. We're here to help!