# Contributing to VS Code Redshift Extension

Thank you for considering contributing to this project! This guide helps you get started with contributing code, documentation, or feedback.

## Ways to contribute

### Report issues
Found a bug or have a feature request? [Create an issue](https://github.com/your-org/vscode-redshift/issues) with:
- Clear description of the problem
- Steps to reproduce (for bugs)
- Expected vs actual behavior
- Your environment (VS Code version, OS, etc.)

### Improve documentation
Documentation improvements are always welcome:
- Fix typos or unclear explanations
- Add examples for common use cases
- Translate content for international users
- Improve code comments and API documentation

### Submit code changes
Ready to contribute code? Follow these steps:

## Development setup

### Prerequisites
- **Node.js 18+** - [Download from nodejs.org](https://nodejs.org/)
- **Java 8+** - [Download from Adoptium](https://adoptium.net/)
- **Git** - [Download from git-scm.com](https://git-scm.com/)
- **VS Code** - [Download from code.visualstudio.com](https://code.visualstudio.com/)

### Installation
```powershell
# Clone the repository
git clone https://github.com/your-org/vscode-redshift.git
cd vscode-redshift

# Install dependencies
npm install

# Set up development environment
npm run setup-dev

# Run tests to verify setup
npm test
```

## Code standards

### TypeScript guidelines
- Use strict TypeScript configuration
- Add type annotations for all public methods
- Include JSDoc comments for public APIs
- Prefer interfaces over type aliases for data structures

### Example code style
```typescript
/**
 * Establishes connection to Redshift database using OAuth authentication.
 * @param config - Database connection configuration
 * @returns Promise that resolves to connection instance
 * @throws ConnectionError when authentication fails
 */
public async connect(config: RedshiftConfig): Promise<RedshiftConnection> {
  // Implementation here
}
```

### Testing requirements
- Write unit tests for all new functionality
- Maintain 100% test coverage for critical paths
- Include both success and failure test cases
- Test VS Code API integration properly

### Documentation requirements
- Update README.md for user-facing changes
- Add JSDoc comments for all public methods
- Include code examples for new features
- Update CHANGELOG.md with your changes

## Pull request process

### Before submitting
1. **Create feature branch**: `git checkout -b feature/your-feature-name`
2. **Write tests**: Ensure new code has appropriate test coverage
3. **Run tests**: `npm test` (all tests must pass)
4. **Update documentation**: Include relevant documentation updates
5. **Lint code**: `npm run lint` (fix any style issues)

### Submitting your pull request
1. **Push your branch**: `git push origin feature/your-feature-name`
2. **Create pull request** on GitHub
3. **Fill out template**: Provide clear description of changes
4. **Link issues**: Reference any related issues with "Fixes #123"
5. **Request review**: Tag maintainers for review

### Pull request template
```markdown
## Description
Brief description of what this PR changes

## Type of change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Performance improvement

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review of code completed
- [ ] Documentation updated
- [ ] No breaking changes (or breaking changes documented)
```

## Review process

### What to expect
- **Initial review**: Within 2-3 business days
- **Feedback**: Constructive suggestions for improvement
- **Iteration**: Work together to refine the changes
- **Approval**: Maintainer approval required before merge

### Review criteria
- Code quality and style consistency
- Test coverage and quality
- Documentation completeness
- Backward compatibility considerations
- Performance impact assessment

## Community guidelines

### Be respectful
- Use welcoming and inclusive language
- Respect differing viewpoints and experiences
- Accept constructive criticism gracefully
- Focus on what's best for the community

### Be collaborative
- Help others learn and grow
- Share knowledge and expertise
- Provide constructive feedback
- Celebrate others' contributions

## Recognition

Contributors are recognized in:
- **CONTRIBUTORS.md** - All contributors listed
- **Release notes** - Major contributions highlighted
- **GitHub insights** - Automatic contribution tracking

## Questions?

- **General questions**: [GitHub Discussions](https://github.com/your-org/vscode-redshift/discussions)
- **Development help**: [Discord community](https://discord.gg/vscode-redshift)
- **Security issues**: [security@redshift-extension.com](mailto:security@redshift-extension.com)

## License

By contributing to this project, you agree that your contributions will be licensed under the MIT License.
