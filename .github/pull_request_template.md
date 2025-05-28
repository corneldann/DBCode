# Pull Request Template

## 📝 Description

Please include a summary of the changes and which issue is fixed. Include relevant motivation and context.

Fixes # (issue number)

## 🎯 Type of Change

Please delete options that are not relevant:

- [ ] 🐛 Bug fix (non-breaking change which fixes an issue)
- [ ] ✨ New feature (non-breaking change which adds functionality)
- [ ] 💥 Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] 📚 Documentation update
- [ ] 🧹 Code cleanup/refactoring
- [ ] 🔒 Security improvement
- [ ] ⚡ Performance improvement
- [ ] 🧪 Test improvement

## 🧪 Testing

Please describe the tests that you ran to verify your changes:

- [ ] Unit tests pass (`npm test`)
- [ ] JDBC integration tests pass (`npm run test-jdbc`)
- [ ] Manual testing completed
- [ ] Extension compiles without errors (`npm run compile`)
- [ ] Java compilation works (`npm run compile-java`)
- [ ] Linting passes (`npm run lint`)

**Test Configuration:**
- OS: [e.g. Windows 10, macOS 12.0, Ubuntu 20.04]
- VS Code Version: [e.g. 1.74.0]
- Java Version: [e.g. OpenJDK 11.0.16]
- Node.js Version: [e.g. 18.12.0]

## 📋 Checklist

- [ ] My code follows the style guidelines of this project
- [ ] I have performed a self-review of my own code
- [ ] I have commented my code, particularly in hard-to-understand areas
- [ ] I have made corresponding changes to the documentation
- [ ] My changes generate no new warnings
- [ ] I have added tests that prove my fix is effective or that my feature works
- [ ] New and existing unit tests pass locally with my changes
- [ ] Any dependent changes have been merged and published in downstream modules

## 🔒 Security Considerations

- [ ] No sensitive information (credentials, tokens, etc.) is included in the code
- [ ] Changes follow security best practices
- [ ] No new security vulnerabilities introduced
- [ ] OAuth/authentication changes are secure

## 📚 Documentation

- [ ] README.md updated if needed
- [ ] JDBC-SETUP.md updated if needed
- [ ] azure-ad-setup-guide.md updated if needed
- [ ] CHANGELOG.md updated
- [ ] Code comments added for complex logic
- [ ] JSDoc comments added for new public functions/classes

## 🚀 Deployment Notes

Any special deployment considerations:
- Configuration changes required
- Breaking changes that need migration
- New dependencies added
- Environment setup changes

## 📸 Screenshots (if applicable)

Add screenshots to help explain your changes.

## 🔗 Related Issues

List any related issues or pull requests:
- Closes #xxx
- Related to #xxx
- Depends on #xxx

## 💬 Additional Notes

Add any other context about the pull request here.
