# Contributing to Codraw

Thank you for your interest in contributing to Codraw! This document provides guidelines and information for contributors.

## Code of Conduct

This project and everyone participating in it is governed by our Code of Conduct. By participating, you are expected to uphold this code.

## How to Contribute

### Reporting Bugs

Before creating bug reports, please check the existing issues as you might find out that you don't need to create one. When you are creating a bug report, please include as many details as possible:

- **Use a clear and descriptive title**
- **Describe the exact steps to reproduce the problem**
- **Provide specific examples to demonstrate the steps**
- **Describe the behavior you observed after following the steps**
- **Explain which behavior you expected to see instead and why**
- **Include screenshots and animated GIFs if possible**

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, please include:

- **Use a clear and descriptive title**
- **Provide a step-by-step description of the suggested enhancement**
- **Provide specific examples to demonstrate the steps**
- **Describe the current behavior and explain which behavior you expected to see instead**
- **Explain why this enhancement would be useful**

## Development Setup

### Prerequisites

- Node.js (version 14 or higher)
- npm or yarn
- Git

### Getting Started

1. **Fork the repository**
   ```bash
   # Fork the repository on GitHub
   # Clone your fork
   git clone https://github.com/YOUR_USERNAME/codraw.git
   cd codraw
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Make your changes**
   - Create a new branch for your feature
   - Make your changes
   - Test your changes thoroughly

5. **Test your changes**
   ```bash
   npm test
   ```

6. **Commit your changes**
   ```bash
   git add .
   git commit -m "Add: Brief description of your changes"
   ```

7. **Push to your fork**
   ```bash
   git push origin your-branch-name
   ```

8. **Create a Pull Request**
   - Go to your fork on GitHub
   - Click "New Pull Request"
   - Select your branch
   - Fill out the PR template
   - Submit the PR

## Coding Standards

### JavaScript
- Use ES6+ features
- Follow the existing code style
- Add JSDoc comments for functions
- Use meaningful variable and function names
- Keep functions small and focused

### CSS
- Use consistent indentation (2 spaces)
- Group related properties together
- Use meaningful class names
- Follow BEM methodology when appropriate

### HTML
- Use semantic HTML elements
- Include proper accessibility attributes
- Keep markup clean and minimal
- Use consistent indentation

## Pull Request Process

1. **Update the README.md** with details of changes if needed
2. **Update the CHANGELOG.md** with details of changes
3. **Update version numbers** in package.json if needed
4. **Ensure all tests pass**
5. **Ensure code follows the project's coding standards**

## Testing

Before submitting a pull request, please ensure:

- [ ] All existing tests pass
- [ ] New tests are added for new functionality
- [ ] Code is tested on multiple browsers
- [ ] Code is tested on mobile devices
- [ ] No console errors or warnings

## License

By contributing to Codraw, you agree that your contributions will be licensed under the MIT License.

## Questions?

If you have any questions about contributing, please:

- Open an issue with the "question" label
- Contact the maintainer at hsn.nati3@gmail.com

Thank you for contributing to Codraw! 🎨
