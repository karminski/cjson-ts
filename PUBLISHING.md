# Publishing Checklist

This document outlines the steps to publish a new version of cJSON-TS to npm.

## Pre-Publishing Checklist

### 1. Code Quality
- [ ] All tests pass: `npm test`
- [ ] Test coverage is > 90%: `npm run test:coverage`
- [ ] No TypeScript errors: `npm run lint`
- [ ] Code is properly formatted

### 2. Documentation
- [ ] README.md is up to date
- [ ] API documentation is complete
- [ ] CHANGELOG.md is updated with new version
- [ ] All examples work correctly

### 3. Version Management
- [ ] Version number follows semantic versioning
- [ ] Version is updated in package.json
- [ ] CHANGELOG.md reflects the new version
- [ ] Git tag is created for the release

### 4. Build Verification
- [ ] Clean build completes: `npm run clean && npm run build`
- [ ] All output formats are generated (ESM, CJS, UMD)
- [ ] Type declarations are generated
- [ ] Build validation passes: `npm run validate`
- [ ] Node.js compatibility test passes: `npm run test:node`
- [ ] Browser test works: Open `scripts/test-browser.html`

### 5. Package Contents
- [ ] package.json has correct metadata
- [ ] LICENSE file is included
- [ ] README.md is included
- [ ] CHANGELOG.md is included
- [ ] Only necessary files are included (check with `npm pack --dry-run`)

## Publishing Steps

### 1. Prepare the Release

```bash
# Ensure you're on the main branch
git checkout main
git pull origin main

# Update version (choose one)
npm version patch  # for bug fixes (1.0.0 -> 1.0.1)
npm version minor  # for new features (1.0.0 -> 1.1.0)
npm version major  # for breaking changes (1.0.0 -> 2.0.0)
```

### 2. Run Final Checks

```bash
# Clean and rebuild
npm run clean
npm run build

# Run all tests
npm test
npm run test:coverage

# Validate build
npm run validate

# Test Node.js compatibility
npm run test:node

# Check package contents
npm pack --dry-run
```

### 3. Publish to npm

```bash
# Login to npm (if not already logged in)
npm login

# Publish (dry run first)
npm publish --dry-run

# Publish for real
npm publish

# For beta/alpha releases
npm publish --tag beta
npm publish --tag alpha
```

### 4. Post-Publishing

```bash
# Push version tag to git
git push origin main
git push origin --tags

# Create GitHub release
# Go to: https://github.com/DaveGamble/cJSON/releases/new
# - Select the version tag
# - Copy changelog content
# - Attach build artifacts if needed
```

## Verification After Publishing

1. **Check npm registry**
   - Visit: https://www.npmjs.com/package/cjson-ts
   - Verify version is updated
   - Check that files are correct

2. **Test installation**
   ```bash
   # In a temporary directory
   mkdir test-install
   cd test-install
   npm init -y
   npm install cjson-ts
   
   # Test ESM import
   node -e "import('cjson-ts').then(m => console.log('ESM works:', !!m.parse))"
   
   # Test CJS require
   node -e "const cJSON = require('cjson-ts'); console.log('CJS works:', !!cJSON.parse)"
   ```

3. **Test in browser**
   - Use unpkg: https://unpkg.com/cjson-ts@latest/dist/index.umd.min.js
   - Use jsdelivr: https://cdn.jsdelivr.net/npm/cjson-ts@latest/dist/index.umd.min.js

## Rollback Procedure

If something goes wrong after publishing:

```bash
# Deprecate the bad version
npm deprecate cjson-ts@<version> "This version has issues, please upgrade"

# Or unpublish (only within 72 hours)
npm unpublish cjson-ts@<version>

# Publish a fixed version
npm version patch
npm publish
```

## Troubleshooting

### Build Fails
- Check TypeScript version compatibility
- Ensure all dependencies are installed
- Clear node_modules and reinstall

### Tests Fail
- Check for environment-specific issues
- Verify test data is correct
- Check for timing issues in async tests

### Publish Fails
- Verify npm credentials: `npm whoami`
- Check package name availability
- Ensure version number is unique
- Check npm registry status

### Type Declarations Missing
- Verify tsconfig.build.json has `declaration: true`
- Check that build:types script runs
- Ensure .d.ts files are in dist/

## Release Schedule

- **Patch releases**: As needed for bug fixes
- **Minor releases**: Monthly for new features
- **Major releases**: Annually or for breaking changes

## Support Channels

- GitHub Issues: https://github.com/DaveGamble/cJSON/issues
- Discussions: https://github.com/DaveGamble/cJSON/discussions

## Maintainer Notes

- Always test in both Node.js and browser environments
- Keep dependencies minimal (currently zero runtime deps)
- Maintain backward compatibility when possible
- Document breaking changes clearly
- Respond to issues and PRs promptly
