# TODO

> **Note**: This is a high-level task summary. For comprehensive task breakdown with acceptance criteria, see [.specify/memory/tasks.md](./.specify/memory/tasks.md)

## Current Status

**Project Phase**: Foundation & Core Features
**Overall Progress**: 40% Complete
**Target Release**: v1.0.0
**Estimated Completion**: 2 weeks

---

## Phase 1: Foundation (Week 1)

### ✅ SETUP-1: Initialize Next.js Project
**Status**: COMPLETED
**Completed**: 2025-11-02

- [x] Create Next.js 14 project with App Router
- [x] Install dependencies (react-markdown, remark-gfm, gray-matter)
- [x] Configure Tailwind CSS with Typography plugin
- [x] Set up TypeScript with strict mode
- [x] Create .env.example template
- [x] Initialize git repository

### ✅ SETUP-2: Create GitHub Spec Kit Documentation
**Status**: COMPLETED
**Completed**: 2025-11-02

- [x] Create `.specify/memory/constitution.md`
- [x] Create `.specify/memory/spec.md`
- [x] Create `.specify/memory/plan.md`
- [x] Create `.specify/memory/tasks.md`
- [x] Create `README.md`
- [x] Create `REQUIREMENTS.md`
- [x] Create `ARCHITECTURE.md`
- [x] Create `TODO.md`

### 🚧 SETUP-3: Configure Dynamic Repository Support
**Status**: IN PROGRESS
**Priority**: P0
**Estimated**: 2 hours

- [x] Update `.env.example` with `GITHUB_REPO` and `GITHUB_PATH`
- [ ] Refactor API routes to use dynamic env vars
- [ ] Update TypeScript types for dynamic config
- [ ] Test with multiple repositories

### 🔲 CORE-1: Implement File Tree Component
**Status**: PENDING
**Priority**: P0
**Estimated**: 4 hours
**Depends On**: SETUP-3

- [ ] Create `FileTree.tsx` component
- [ ] Implement folder expansion/collapse
- [ ] Add file selection state management
- [ ] Style active file highlighting
- [ ] Add keyboard navigation

### 🔲 CORE-2: Create API Routes
**Status**: PENDING
**Priority**: P0
**Estimated**: 4 hours
**Depends On**: SETUP-3

- [ ] `/api/files` - List files from GitHub
- [ ] `/api/files/content` - Get file content with 404 handling
- [ ] `/api/files/commit` - Commit changes to GitHub
- [ ] `/api/comments` - Get/save comments (future)
- [ ] Add error handling and caching

### 🔲 CORE-3: Build Markdown Viewer (Formatted Mode)
**Status**: PENDING
**Priority**: P0
**Estimated**: 4 hours
**Depends On**: CORE-1, CORE-2

- [ ] Create `MarkdownViewer.tsx` with three view modes
- [ ] Implement formatted view with react-markdown
- [ ] Add Tailwind Typography styling
- [ ] Support GitHub Flavored Markdown (tables, task lists)
- [ ] Add syntax highlighting for code blocks

---

## Phase 2: Advanced Features (Week 2)

### 🔲 CORE-4: Implement Comment Panel
**Status**: PENDING
**Priority**: P1
**Estimated**: 6 hours

- [ ] Create `CommentPanel.tsx` component
- [ ] Implement resizable panel (drag handler)
- [ ] Add comment type badges (Issue, Question, Suggestion, Comment)
- [ ] Implement "Jump to line" functionality
- [ ] Add comment export as JSON

### 🔲 CORE-5: Build Section-Based Commenting (Formatted View)
**Status**: PENDING
**Priority**: P1
**Estimated**: 6 hours
**Depends On**: CORE-3, CORE-4

- [ ] Create `FormattedMarkdownWithComments.tsx`
- [ ] Split content into sections by headings
- [ ] Add hover-based 💬 button on left side
- [ ] Implement comment dialog/modal
- [ ] Show comment indicators on sections

### 🔲 CORE-6: Implement Line-Based Commenting (Raw View)
**Status**: PENDING
**Priority**: P1
**Estimated**: 4 hours
**Depends On**: CORE-3, CORE-4

- [ ] Add raw view with line numbers
- [ ] Make line numbers clickable
- [ ] Implement comment attachment to lines
- [ ] Add line highlighting when jumping
- [ ] Show comment count per line

### 🔲 ADV-1: Create Split-Pane Editor
**Status**: PENDING
**Priority**: P1
**Estimated**: 8 hours
**Depends On**: CORE-3

- [ ] Create `MarkdownEditor.tsx` component
- [ ] Implement split-pane layout with resizable divider
- [ ] Add live preview sync with editing
- [ ] Implement cursor position tracking
- [ ] Add scroll sync between editor and preview

### 🔲 ADV-2: Add Undo/Redo System
**Status**: PENDING
**Priority**: P1
**Estimated**: 4 hours
**Depends On**: ADV-1

- [ ] Implement 50-state history buffer
- [ ] Track cursor position in history
- [ ] Add Ctrl+Z / Ctrl+Y keyboard shortcuts
- [ ] Show undo/redo buttons with state
- [ ] Test with large documents

### 🔲 ADV-3: Implement Auto-Save
**Status**: PENDING
**Priority**: P1
**Estimated**: 3 hours
**Depends On**: ADV-1

- [ ] Save drafts to localStorage every 3 seconds
- [ ] Add timestamp to drafts
- [ ] Detect unsaved drafts on load
- [ ] Prompt user to restore or discard
- [ ] Clear drafts on successful commit

### 🔲 ADV-4: Add Markdown Validation
**Status**: PENDING
**Priority**: P1
**Estimated**: 3 hours
**Depends On**: ADV-1

- [ ] Validate unmatched bold markers (`**`)
- [ ] Validate unmatched italic markers (`*`)
- [ ] Validate unmatched code backticks
- [ ] Validate unclosed link brackets
- [ ] Show validation panel with errors

### 🔲 ADV-5: Create Enhanced Formatting Toolbar
**Status**: PENDING
**Priority**: P2
**Estimated**: 4 hours
**Depends On**: ADV-1

- [ ] Add 20+ formatting tools
- [ ] Implement keyboard shortcuts
- [ ] Add sticky positioning
- [ ] Show tooltips with shortcuts
- [ ] Support text selection formatting

### 🔲 ADV-6: Implement Custom Commit Dialog
**Status**: PENDING
**Priority**: P1
**Estimated**: 2 hours
**Depends On**: CORE-2, ADV-1

- [ ] Create commit message dialog
- [ ] Add default commit message generation
- [ ] Implement Ctrl+S keyboard shortcut
- [ ] Show commit success/error feedback
- [ ] Clear draft on successful commit

---

## Phase 3: Polish & Documentation (Week 3-4)

### 🔲 DOC-1: Write User Documentation
**Status**: PENDING
**Priority**: P2
**Estimated**: 4 hours

- [ ] Expand README with screenshots
- [ ] Create setup guide
- [ ] Document all keyboard shortcuts
- [ ] Add troubleshooting section
- [ ] Record demo video

### 🔲 DOC-2: Create Developer Documentation
**Status**: PENDING
**Priority**: P2
**Estimated**: 3 hours

- [ ] Document component API
- [ ] Add architecture diagrams
- [ ] Create contributing guide
- [ ] Document environment variables
- [ ] Add code examples

### 🔲 DOC-3: Write Deployment Guide
**Status**: PENDING
**Priority**: P2
**Estimated**: 2 hours

- [ ] Document Vercel deployment
- [ ] Add environment variable setup
- [ ] Document other platforms (Netlify, AWS)
- [ ] Create deployment checklist
- [ ] Add monitoring setup

### 🔲 DEPLOY-1: Set Up Production Deployment
**Status**: PENDING
**Priority**: P0
**Estimated**: 2 hours

- [ ] Create GitHub repository
- [ ] Push code to GitHub
- [ ] Configure Vercel project
- [ ] Set environment variables
- [ ] Deploy to production

### 🔲 DEPLOY-2: Configure Monitoring
**Status**: PENDING
**Priority**: P2
**Estimated**: 2 hours
**Depends On**: DEPLOY-1

- [ ] Set up Vercel Analytics
- [ ] Configure error tracking
- [ ] Add performance monitoring
- [ ] Set up uptime monitoring
- [ ] Create alert rules

---

## Backlog (Future Releases)

### v1.1.0 - Enhanced Features
- [ ] Search functionality across all specs
- [ ] PDF export capability
- [ ] Keyboard navigation improvements
- [ ] Dark mode support
- [ ] Mobile editing optimization

### v2.0.0 - Collaboration Features
- [ ] Clerk authentication integration
- [ ] Role-based access control (RBAC)
- [ ] Real-time collaboration
- [ ] Comment threading (replies)
- [ ] Notification system (email/Slack)

### v2.1.0 - Multi-Repository Support
- [ ] Dashboard view for multiple repositories
- [ ] Repository switcher in UI
- [ ] Cross-repository search
- [ ] Unified comment management
- [ ] Repository analytics

### v3.0.0 - AI Integration
- [ ] AI-powered spec generation
- [ ] Automatic validation and suggestions
- [ ] Smart comment categorization
- [ ] Specification quality scoring
- [ ] Auto-generated diagrams

---

## Bug Fixes & Issues

### Known Issues
1. ⚠️ **Favicon 404 Error**: Needs proper favicon.ico or icon.svg
2. ⚠️ **API 500 on Missing Comments**: Should return empty array instead
3. ⚠️ **Raw Button Caching**: Browser caching prevents new button from appearing

### Recently Fixed
- ✅ API now handles 404 for missing comment files gracefully
- ✅ Added NSQ-branded SVG favicon
- ✅ Cleared .next cache to show Raw button

---

## Notes

- **Estimated Total Effort**: 72 hours (~2 weeks for 1 developer)
- **Critical Path**: 42 hours (tasks that block other tasks)
- **Can Be Parallelized**: 30 hours (independent tasks)
- **Current Velocity**: ~8 hours/day development time

---

**For detailed task breakdown with acceptance criteria**, see [.specify/memory/tasks.md](./.specify/memory/tasks.md)

**Last Updated**: 2025-11-02
**Current Sprint**: Foundation & Core Features
**Next Review**: 2025-11-09
