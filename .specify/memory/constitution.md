# GitHub Spec Kit Editor - Project Constitution

**version:** 1.0.0
**status:** Active
**last_updated:** 2025-11-02
**owner:** dbbuilder Team

## Purpose

GitHub Spec Kit Editor is a universal web-based specification viewer and editor that enables collaborative review, inline commenting, and version control for specification-driven development (SDD) workflows. This tool supports any GitHub repository using the GitHub Spec Kit methodology.

## Fundamental Principles

### 1. Repository Agnostic Design
- **Principle**: The editor must work with ANY GitHub repository, not hardcoded to a single project
- **Implementation**: Dynamic repository configuration via environment variables
- **Rationale**: Maximum reusability across all SDD projects

### 2. GitHub Spec Kit Native
- **Principle**: First-class support for GitHub Spec Kit file structure (constitution.md, spec.md, plan.md, tasks.md)
- **Implementation**: Special UI/UX treatment for Spec Kit documents
- **Rationale**: Optimize for the primary use case while supporting generic markdown

### 3. Collaborative Review Workflow
- **Principle**: Enable team-based specification review with inline comments
- **Implementation**: Section-based and line-based commenting with type categorization
- **Rationale**: Specifications require collaborative refinement before implementation

### 4. Git-First Version Control
- **Principle**: All changes must be versioned through Git with meaningful commits
- **Implementation**: GitHub API integration for read/write with custom commit messages
- **Rationale**: Specifications are source code and must be treated with same rigor

### 5. Zero Local State
- **Principle**: All data lives in GitHub, no local database required
- **Implementation**: Comments stored as JSON files in `.specify/reviews/`, specs in `.specify/memory/`
- **Rationale**: Simplicity, portability, and GitHub as single source of truth

## Technology Constraints

### Framework Stack
- **Frontend**: Next.js 14+ (App Router)
- **Styling**: Tailwind CSS 3+ with Typography plugin
- **Markdown**: react-markdown with remark-gfm
- **Deployment**: Vercel (serverless)
- **Rationale**: Modern, performant, cost-effective stack with excellent DX

### GitHub Integration
- **Authentication**: GitHub Personal Access Tokens (fine-grained preferred)
- **API**: GitHub Contents API for file operations
- **Rate Limits**: Respect 5,000 requests/hour limit with caching
- **Permissions Required**: Contents (read/write), Metadata (read)

### Editor Capabilities
- **MUST HAVE**:
  - Undo/Redo with minimum 50-state history
  - Auto-save drafts to localStorage every 3 seconds
  - Markdown syntax validation before commit
  - Custom commit message input
  - Keyboard shortcuts (Ctrl+Z, Ctrl+Y, Ctrl+S, Ctrl+K, etc.)

- **SHOULD HAVE**:
  - Live preview side-by-side with editor
  - Enhanced formatting toolbar (20+ tools)
  - PDF export capability
  - Search/replace functionality

### Commenting System
- **Comment Types**: Issue, Question, Suggestion, Comment
- **Storage Format**: JSON files in `.specify/reviews/{filename}.comments.json`
- **Attachment**: Comments attached to line numbers or sections
- **Export**: JSON export for backup/migration

## Performance Requirements

- **Page Load**: Initial render under 2 seconds
- **GitHub API Calls**: Cached with 60-second revalidation
- **Editor Responsiveness**: Keystroke latency under 50ms
- **Comment Panel**: Resizable from 100px to 600px height

## Security Constraints

### Secrets Management
- **NO** hardcoded tokens in source code
- **NO** tokens in client-side JavaScript
- GitHub tokens MUST be server-side environment variables only
- Rotate tokens immediately if exposed

### Access Control
- Future: RBAC via Clerk for editing permissions
- Current: Anyone with the URL can view, anyone with token can edit
- Comments: Public, no authentication required (trust-based)

## User Experience Principles

### Three View Modes
1. **Formatted** - Beautiful rendered markdown with section-based commenting
2. **Edit** - Split-pane editor with live preview and advanced features
3. **Raw** - Line-by-line view with clickable line numbers for precise commenting

### Progressive Enhancement
- Core functionality must work without JavaScript
- Enhanced features (commenting, editing) require JavaScript
- Graceful degradation for missing features

### Mobile Considerations
- Viewing must work on mobile (responsive)
- Editing optimized for desktop/tablet (minimum 768px width)
- Touch-friendly comment buttons and panels

## Quality Standards

### Code Quality
- **TypeScript**: Strict mode, no `any` types without justification
- **Components**: Functional components with hooks, no class components
- **File Structure**: Colocation of related code (components, types, utils)
- **Naming**: Clear, descriptive names (no abbreviations except standard ones)

### Testing Strategy
- **Manual Testing**: Required for all UI changes
- **E2E Testing**: Future consideration with Playwright
- **Visual Regression**: Screenshots in git for major UI changes

### Documentation
- **README**: Comprehensive setup and usage guide
- **Inline Comments**: For complex logic only, prefer self-documenting code
- **API Documentation**: JSDoc for all public functions
- **Changelog**: Semantic versioning with detailed release notes

## Deployment Architecture

### Vercel Deployment
- **Environments**: Production, Preview, Development
- **Environment Variables**: Set via Vercel CLI or dashboard
- **Build**: Standard Next.js build process
- **Domain**: Custom domain support via Vercel

### Configuration Management
```env
# Required
GITHUB_TOKEN=<fine-grained-personal-access-token>

# Optional (defaults to dbbuilder/github-spec-kit-editor)
GITHUB_REPO=owner/repository
GITHUB_PATH=.specify

# Optional UI configuration
NEXT_PUBLIC_APP_NAME="GitHub Spec Kit Editor"
```

## Maintenance and Evolution

### Versioning Strategy
- **Semantic Versioning**: MAJOR.MINOR.PATCH
- **Git Tags**: Tag all production releases
- **Branch Strategy**: main for production, feature branches for development

### Breaking Changes
- **Backward Compatibility**: Maintain for at least one major version
- **Migration Guides**: Required for all breaking changes
- **Deprecation Warnings**: 3-month notice before removal

### Community Contribution
- **License**: MIT (maximally permissive)
- **Contributing Guide**: Clear guidelines for PRs
- **Code of Conduct**: Respectful, inclusive collaboration
- **Issue Templates**: Bug report, feature request, question

## Non-Negotiables

These constraints CANNOT be compromised:

1. **GitHub as Source**: All data must live in GitHub, never local-only
2. **Repository Agnostic**: Must work with any repo, not project-specific
3. **Git Versioning**: All changes must go through Git commits
4. **Zero Backend**: Serverless only, no database, no backend server
5. **Open Source**: Publicly available, MIT licensed

## Success Criteria

This project is successful when:

1. ✅ Any team can use it with their GitHub repository in under 5 minutes
2. ✅ Specification review cycle time reduced by 50% vs. traditional PRs
3. ✅ Zero reported data loss incidents (Git as source of truth)
4. ✅ Community adoption: 10+ public repositories using it
5. ✅ Positive feedback: 90%+ satisfaction from early adopters

---

**Approved by**: dbbuilder Team
**Effective Date**: 2025-11-02
**Review Cycle**: Quarterly
