# Architecture

> **Note**: This is a high-level architecture overview. For comprehensive technical implementation details, see [.specify/memory/plan.md](./.specify/memory/plan.md)

## System Overview

GitHub Spec Kit Editor is a serverless Next.js application that provides a web-based interface for viewing, editing, and commenting on GitHub-hosted specification documents. It uses GitHub as the sole data store (zero local state) and integrates via the GitHub Contents API.

```
┌─────────────┐      HTTPS      ┌──────────────────┐      GitHub API      ┌──────────┐
│   Browser   │ ←──────────────→ │   Next.js App    │ ←───────────────────→ │  GitHub  │
│   (Client)  │                  │  (Vercel Edge)   │                       │   Repo   │
└─────────────┘                  └──────────────────┘                       └──────────┘
      ↓                                   ↓                                       ↓
 localStorage                         API Routes                          .specify/
 (drafts only)                    (/api/files/*)                         ├── memory/
                                                                          │   ├── constitution.md
                                                                          │   ├── spec.md
                                                                          │   ├── plan.md
                                                                          │   └── tasks.md
                                                                          └── reviews/
                                                                              └── *.comments.json
```

## Architecture Principles

### 1. Serverless-First
- **No backend server**: Runs entirely on Vercel Edge Functions
- **No database**: GitHub is the database (single source of truth)
- **Stateless**: Each request is independent
- **Scalable**: Automatic scaling via Vercel infrastructure

### 2. GitHub as Database
- **Specifications**: Stored in `.specify/memory/` as markdown files
- **Comments**: Stored in `.specify/reviews/` as JSON files
- **Version Control**: Git provides complete audit trail
- **Access Control**: Managed via GitHub permissions (future)

### 3. Zero Local State
- **No persistence**: All data lives in GitHub
- **Drafts only**: localStorage used only for unsaved edits
- **Cleared on commit**: Drafts removed after successful save
- **Portable**: Works from any device, any browser

### 4. Repository Agnostic
- **Dynamic configuration**: Repository specified via environment variables
- **No hardcoding**: Works with any GitHub repo following Spec Kit structure
- **Multi-repo capable**: Can be deployed multiple times for different repos

## Technology Stack

### Frontend Framework
```
Next.js 14.2+ (App Router)
├── React 18.3+
├── TypeScript 5.3+
└── Tailwind CSS 3.4+
    └── @tailwindcss/typography
```

**Rationale**: Modern, performant, excellent developer experience, built-in API routes.

### Markdown Processing
```
react-markdown 9.0+
├── remark-gfm (GitHub Flavored Markdown)
└── gray-matter (front matter parsing)
```

**Rationale**: Secure (no dangerouslySetInnerHTML), extensible, GFM support.

### GitHub Integration
```
@octokit/rest 20.0+ (future)
└── GitHub Contents API v3
```

**Rationale**: Official GitHub API client, well-documented, actively maintained.

### Deployment
```
Vercel
├── Edge Functions
├── Serverless Functions
└── CDN (static assets)
```

**Rationale**: Zero-config deployment, excellent Next.js integration, generous free tier.

## Component Architecture

### Application Structure

```
src/
├── app/                        # Next.js App Router
│   ├── layout.tsx             # Root layout with header/footer
│   ├── page.tsx               # Home page (file selector + viewer)
│   ├── globals.css            # Global styles
│   └── api/                   # API routes (serverless functions)
│       ├── files/
│       │   ├── route.ts       # GET /api/files (list files)
│       │   ├── content/
│       │   │   └── route.ts   # GET /api/files/content (get content)
│       │   └── commit/
│       │       └── route.ts   # POST /api/files/commit (save changes)
│       └── comments/
│           └── route.ts       # GET/POST /api/comments (future)
├── components/                # React components
│   ├── FileTree.tsx          # File navigation sidebar
│   ├── MarkdownViewer.tsx    # Main viewer (3 view modes)
│   ├── MarkdownEditor.tsx    # Split-pane editor
│   ├── MarkdownToolbar.tsx   # Formatting toolbar
│   ├── CommentPanel.tsx      # Resizable comments panel
│   └── FormattedMarkdownWithComments.tsx  # Section commenting
└── types/                    # TypeScript type definitions
    └── index.ts              # Shared types (Comment, FileNode, etc.)
```

### Component Hierarchy

```
RootLayout
└── HomePage
    ├── FileTree
    │   └── FileTreeNode (recursive)
    └── MarkdownViewer
        ├── ViewModeSwitcher (buttons)
        ├── [Formatted Mode]
        │   └── FormattedMarkdownWithComments
        │       └── ReactMarkdown
        ├── [Edit Mode]
        │   ├── MarkdownToolbar
        │   ├── MarkdownEditor (textarea)
        │   └── ReactMarkdown (preview)
        └── [Raw Mode]
            ├── LineNumbers (clickable)
            └── RawContent
        └── CommentPanel (all modes)
            └── CommentList
                └── CommentCard
```

## Data Flow

### 1. View Specification Flow

```
User clicks file in FileTree
    ↓
Component calls GET /api/files/content?path=memory/spec.md
    ↓
API route fetches from GitHub Contents API
    ↓
GitHub returns base64-encoded content
    ↓
API decodes and returns as text
    ↓
Component renders markdown with react-markdown
```

### 2. Comment Flow

```
User clicks 💬 button on section
    ↓
Component shows comment dialog
    ↓
User fills form (author, type, text, references)
    ↓
Component adds comment to local state
    ↓
User clicks "Export Comments JSON"
    ↓
Browser downloads {filename}.comments.json
    ↓
User manually commits to .specify/reviews/ in GitHub
    ↓
On next load, GET /api/files/content?path=reviews/{filename}.comments.json
    ↓
Comments displayed in CommentPanel
```

### 3. Edit & Commit Flow

```
User enters Edit mode
    ↓
Component loads content into textarea
    ↓
User types (keystrokes tracked with debounce)
    ↓
Auto-save to localStorage every 3 seconds
    ↓
User presses Ctrl+S or clicks "Save to GitHub"
    ↓
Component shows commit message dialog
    ↓
POST /api/files/commit with { path, content, message }
    ↓
API route:
  1. GET current file SHA from GitHub
  2. PUT updated content with SHA and commit message
    ↓
GitHub creates commit and returns new SHA
    ↓
API returns success
    ↓
Component clears localStorage draft
    ↓
Component shows success message
```

## API Routes

### GET /api/files
**Purpose**: List all files in repository

**Response**:
```json
{
  "success": true,
  "files": [
    {
      "name": "constitution.md",
      "path": "memory/constitution.md",
      "type": "file"
    },
    {
      "name": "memory",
      "path": "memory",
      "type": "folder",
      "children": [...]
    }
  ]
}
```

### GET /api/files/content
**Purpose**: Get content of a specific file

**Query Params**: `?path=memory/spec.md`

**Response**:
```json
{
  "success": true,
  "content": "# Specification\n\n...",
  "path": "memory/spec.md",
  "exists": true
}
```

**Note**: Returns `exists: false` with `content: null` for missing files (e.g., comments that don't exist yet).

### POST /api/files/commit
**Purpose**: Commit changes to GitHub

**Request Body**:
```json
{
  "path": "memory/spec.md",
  "content": "# Updated Specification\n\n...",
  "message": "Update specification with new requirements"
}
```

**Response**:
```json
{
  "success": true,
  "sha": "abc123...",
  "commit": {
    "sha": "def456...",
    "url": "https://github.com/..."
  }
}
```

## Security Architecture

### Token Management
```
Environment Variables (.env.local)
    ↓
GITHUB_TOKEN stored server-side only
    ↓
API routes access via process.env.GITHUB_TOKEN
    ↓
NEVER exposed to client-side JavaScript
    ↓
Transmitted only in GitHub API requests (HTTPS)
```

### Input Validation
- **Path traversal prevention**: Reject `..` and absolute paths
- **Content sanitization**: react-markdown handles XSS prevention
- **Rate limiting**: Respect GitHub API limits (5,000 req/hour)
- **Error handling**: Never expose sensitive info in errors

## Performance Optimization

### Caching Strategy
```
GitHub API Response
    ↓
Next.js applies cache: { next: { revalidate: 60 } }
    ↓
Cached for 60 seconds
    ↓
Subsequent requests served from cache
    ↓
After 60s, revalidate with GitHub
```

### Code Splitting
- **Route-based**: Each page lazy-loaded
- **Component-based**: Heavy components (CodeMirror) dynamically imported
- **Asset optimization**: Images optimized via next/image

### Rendering Strategy
- **Static**: Layout and global components (header/footer)
- **Dynamic**: File content (always fresh from GitHub)
- **Client**: Interactive components (editor, comment panel)

## Deployment Architecture

### Vercel Edge Network
```
User Request
    ↓
Vercel Edge (CDN closest to user)
    ↓
[Static Assets Cached] or [Serverless Function]
    ↓
GitHub API (if needed)
    ↓
Response
```

### Environment Configuration
```bash
# Production (.env.local or Vercel dashboard)
GITHUB_TOKEN=github_pat_...
GITHUB_REPO=owner/repository
GITHUB_PATH=.specify

# Deployment
vercel --prod
```

### Scaling Characteristics
- **Horizontal**: Automatic via Vercel (handles traffic spikes)
- **Geographic**: Edge locations worldwide
- **Cost model**: Pay-per-execution (serverless functions)
- **Limits**: GitHub API rate limits (5,000/hour with token)

## Monitoring & Observability

### Metrics to Track
1. **Performance**: Page load time, API response time
2. **Errors**: GitHub API failures, client-side exceptions
3. **Usage**: Page views, file views, edits, comments
4. **GitHub API**: Rate limit consumption, quota remaining

### Tools
- **Vercel Analytics**: Page views, performance metrics
- **Vercel Logs**: Serverless function logs
- **GitHub**: API rate limit headers
- **Browser**: Console errors, Network tab

## Failure Modes & Recovery

### Scenario 1: GitHub API Down
- **Impact**: Cannot load or save files
- **Mitigation**: Show error message, retry with exponential backoff
- **Recovery**: User waits for GitHub to recover

### Scenario 2: Rate Limit Exceeded
- **Impact**: 403 Forbidden from GitHub API
- **Mitigation**: Show rate limit message with time until reset
- **Recovery**: Wait until rate limit window resets (1 hour)

### Scenario 3: Invalid Token
- **Impact**: 401 Unauthorized from GitHub API
- **Mitigation**: Show token configuration instructions
- **Recovery**: Update GITHUB_TOKEN in environment variables

### Scenario 4: Lost Unsaved Changes
- **Impact**: User closes browser before saving
- **Mitigation**: Auto-save drafts to localStorage every 3 seconds
- **Recovery**: Prompt to restore draft on next visit

## Future Architecture Considerations

### v2.0: Real-time Collaboration
- **WebSockets**: Via Vercel Edge Functions or Pusher
- **Conflict Resolution**: Operational Transform or CRDTs
- **User Presence**: Show who's viewing/editing

### v2.1: Multi-Repository Dashboard
- **Repository List**: Stored in user preferences (localStorage or database)
- **Unified Search**: Index across multiple repos
- **Cross-repo Comments**: Link comments across specifications

### v3.0: AI Integration
- **LLM API**: OpenAI, Anthropic Claude, or local models
- **Spec Generation**: AI-powered spec drafting
- **Validation**: Automated spec quality checks
- **Suggestions**: Context-aware improvement recommendations

---

**For detailed technical implementation**, see [.specify/memory/plan.md](./.specify/memory/plan.md)

**Last Updated**: 2025-11-02
**Version**: 1.0.0
