# Contributing Guidelines

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/ai-mock-interview.git`
3. Create a feature branch: `git checkout -b feature/amazing-feature`
4. Make your changes
5. Commit: `git commit -m 'Add amazing feature'`
6. Push: `git push origin feature/amazing-feature`
7. Open a Pull Request

## Code Standards

### TypeScript
- Use strict mode
- Define proper types for all functions
- Avoid `any` type unless necessary
- Use meaningful variable names

### React
- Functional components with hooks
- Proper prop typing
- Memoization for expensive components
- Proper error boundaries

### Express
- Use middleware properly
- Validate input on all routes
- Return proper HTTP status codes
- Use async/await

### CSS/Styling
- Use Tailwind CSS utility classes
- Follow design system
- Mobile-first approach
- Consistent spacing and colors

## Testing

```bash
# Run tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test authController.test.ts
```

## Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

Types: feat, fix, docs, style, refactor, test, chore

Example:
```
feat(auth): add email verification

Add email verification functionality to user registration
- Send verification email
- Verify email token
- Update user verified status

Closes #123
```

## Pull Request Process

1. Update documentation
2. Add tests for new features
3. Ensure all tests pass
4. Update CHANGELOG.md
5. Request review from maintainers

## Reporting Issues

- Use descriptive titles
- Provide reproduction steps
- Include error messages and logs
- Specify browser/environment
- Add screenshots if applicable

## Feature Requests

- Describe use case
- Explain expected behavior
- Provide examples
- Discuss implementation approach
