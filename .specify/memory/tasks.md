# GitHub Spec Kit Editor - Implementation Tasks

**version:** 1.0.0
**status:** Draft
**created:** 2025-11-02
**last_updated:** 2025-11-02
**owner:** dbbuilder Team

## Overview

This document breaks down the GitHub Spec Kit Editor implementation into focused, actionable tasks. Tasks are organized by category and priority, with clear deliverables and acceptance criteria.

## Task Categorization

Tasks are organized into the following categories:

1. **Setup & Infrastructure** - Project initialization, configuration, deployment setup
2. **Core Features** - Essential functionality for MVP
3. **Advanced Features** - Enhanced capabilities beyond MVP
4. **Documentation** - User guides, API documentation, developer onboarding
5. **Deployment & Operations** - Production deployment, monitoring, maintenance

## Task Priority Levels

- **P0 (Critical)**: Required for MVP, blocks other work
- **P1 (High)**: Essential MVP features, user-facing
- **P2 (Medium)**: Enhanced capabilities, can ship without
- **P3 (Low)**: Nice-to-have, future enhancements

## Task Dependencies

```
Setup (SETUP-1, SETUP-2)
  ↓
API Routes (CORE-1, CORE-2, CORE-3)
  ↓
Components (CORE-4, CORE-5, CORE-6, CORE-7)
  ↓
Advanced Features (ADV-1 through ADV-6)
  ↓
Documentation (DOC-1, DOC-2)
  ↓
Deployment (DEPLOY-1, DEPLOY-2)
```

---

## Setup & Infrastructure Tasks

### SETUP-1: Initialize Next.js Project with TypeScript

**Priority**: P0 (Critical)
**Estimated Effort**: 2 hours
**Dependencies**: None

**Description**:
Set up Next.js 14+ project with App Router, TypeScript strict mode, and project structure.

**Deliverables**:
- Next.js 14.2+ initialized with `create-next-app`
- TypeScript configured with strict mode
- Project structure created:
  ```
  src/
    app/
      api/
        files/
        comments/
      page.tsx
    components/
      FileTree/
      MarkdownViewer/
      MarkdownEditor/
      CommentPanel/
    lib/
      github.ts
      types.ts
    utils/
  ```
- `.env.example` with required variables
- `.gitignore` configured

**Acceptance Criteria**:
- [ ] `npm run dev` starts development server successfully
- [ ] TypeScript strict mode enabled, no type errors
- [ ] All required directories created
- [ ] `.env.example` documents GITHUB_TOKEN, GITHUB_REPO, GITHUB_PATH

**Implementation Notes**:
```bash
npx create-next-app@latest github-spec-kit-editor --typescript --tailwind --app --use-npm
cd github-spec-kit-editor
npm install @octokit/rest react-markdown remark-gfm rehype-highlight
npm install -D @types/node
```

---

### SETUP-2: Configure Tailwind CSS with Typography Plugin

**Priority**: P0 (Critical)
**Estimated Effort**: 1 hour
**Dependencies**: SETUP-1

**Description**:
Configure Tailwind CSS with Typography plugin for styled markdown rendering and custom theme.

**Deliverables**:
- Tailwind CSS configured in `tailwind.config.ts`
- Typography plugin installed and configured
- Custom color palette for comment types
- Dark mode support
- Custom utility classes for editor layout

**Acceptance Criteria**:
- [ ] `@tailwindcss/typography` installed
- [ ] `prose` classes work for markdown rendering
- [ ] Custom colors defined: `issue-red`, `question-blue`, `suggestion-green`, `comment-gray`
- [ ] Dark mode toggle works (prefer-color-scheme)
- [ ] All Tailwind utilities available in components

**Implementation Notes**:
```typescript
// tailwind.config.ts
module.exports = {
  theme: {
    extend: {
      colors: {
        'issue-red': '#dc2626',
        'question-blue': '#2563eb',
        'suggestion-green': '#16a34a',
        'comment-gray': '#6b7280',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};
```

---

### SETUP-3: Set Up GitHub API Client

**Priority**: P0 (Critical)
**Estimated Effort**: 2 hours
**Dependencies**: SETUP-1

**Description**:
Create GitHub API client wrapper using Octokit with proper error handling and type definitions.

**Deliverables**:
- `src/lib/github.ts` with Octokit client
- Helper functions for file operations
- Type definitions for GitHub responses
- Error handling utilities
- Token validation function

**Acceptance Criteria**:
- [ ] Octokit initialized with server-side token
- [ ] Helper functions: `getFileTree()`, `getFileContent()`, `commitFile()`, `getComments()`, `saveComments()`
- [ ] All functions properly typed
- [ ] Error handling with specific error types
- [ ] Token validation on initialization

**Implementation Notes**:
```typescript
// src/lib/github.ts
import { Octokit } from '@octokit/rest';

export class GitHubClient {
  private octokit: Octokit;
  private owner: string;
  private repo: string;

  constructor() {
    this.octokit = new Octokit({
      auth: process.env.GITHUB_TOKEN,
    });

    const [owner, repo] = process.env.GITHUB_REPO!.split('/');
    this.owner = owner;
    this.repo = repo;
  }

  async validateToken(): Promise<boolean> {
    try {
      await this.octokit.users.getAuthenticated();
      return true;
    } catch (error) {
      return false;
    }
  }

  // ... other methods
}
```

---

## Core Features Tasks

### CORE-1: Implement File Tree API Route

**Priority**: P0 (Critical)
**Estimated Effort**: 3 hours
**Dependencies**: SETUP-3

**Description**:
Create API route to fetch repository file tree structure with caching.

**Deliverables**:
- `src/app/api/files/route.ts` with GET handler
- Support for `path` query parameter
- Response caching with 60-second revalidation
- Error handling for missing repositories
- Type-safe response format

**Acceptance Criteria**:
- [ ] GET `/api/files?path=.specify/memory` returns file list
- [ ] Response cached with proper headers
- [ ] Returns 400 for invalid paths
- [ ] Returns 404 for non-existent paths
- [ ] Returns 403 for insufficient permissions
- [ ] Response matches FileNode interface

**Implementation Notes**:
```typescript
// src/app/api/files/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const path = searchParams.get('path') || '.specify/memory';

  const client = new GitHubClient();
  const files = await client.getFileTree(path);

  return Response.json({ files }, {
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
    },
  });
}
```

**Testing Checklist**:
- [ ] Test with default path
- [ ] Test with custom path
- [ ] Test with non-existent path
- [ ] Test cache headers present
- [ ] Test error responses

---

### CORE-2: Implement File Content API Route

**Priority**: P0 (Critical)
**Estimated Effort**: 2 hours
**Dependencies**: SETUP-3

**Description**:
Create API route to fetch individual file content with metadata.

**Deliverables**:
- `src/app/api/files/content/route.ts` with GET handler
- Support for `path` query parameter (required)
- Base64 to UTF-8 conversion
- Response caching
- SHA included for conflict detection

**Acceptance Criteria**:
- [ ] GET `/api/files/content?path=.specify/memory/spec.md` returns file content
- [ ] Response includes content, sha, size, lastModified
- [ ] Returns 400 for missing path parameter
- [ ] Returns 404 for non-existent files
- [ ] Returns 400 for directories
- [ ] Handles files up to 1MB

**Implementation Notes**:
```typescript
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const path = searchParams.get('path');

  if (!path) {
    return Response.json({ error: 'Missing path parameter' }, { status: 400 });
  }

  const client = new GitHubClient();
  const fileData = await client.getFileContent(path);

  return Response.json(fileData, {
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
    },
  });
}
```

**Testing Checklist**:
- [ ] Test markdown file retrieval
- [ ] Test JSON file retrieval (comments)
- [ ] Test missing path parameter
- [ ] Test non-existent file
- [ ] Test directory path (should fail)

---

### CORE-3: Implement File Commit API Route

**Priority**: P0 (Critical)
**Estimated Effort**: 3 hours
**Dependencies**: SETUP-3

**Description**:
Create API route to commit file changes with conflict detection.

**Deliverables**:
- `src/app/api/files/commit/route.ts` with POST handler
- Request body validation
- SHA-based conflict detection
- Base64 encoding for content
- Cache invalidation after commit
- Commit metadata in response

**Acceptance Criteria**:
- [ ] POST `/api/files/commit` with valid body commits successfully
- [ ] Returns commit SHA and URL
- [ ] Returns 400 for missing fields
- [ ] Returns 409 for SHA conflicts
- [ ] Invalidates relevant caches
- [ ] Handles UTF-8 content correctly

**Implementation Notes**:
```typescript
export async function POST(request: Request) {
  const body = await request.json();
  const { path, content, message, sha } = body;

  // Validation
  if (!path || !content || !message || !sha) {
    return Response.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const client = new GitHubClient();

  try {
    const commit = await client.commitFile(path, content, message, sha);

    // Invalidate cache
    revalidatePath('/api/files/content');

    return Response.json({ success: true, commit });
  } catch (error) {
    if (error.status === 409) {
      return Response.json({
        error: 'Conflict: File was modified. Please refresh and try again.'
      }, { status: 409 });
    }
    throw error;
  }
}
```

**Testing Checklist**:
- [ ] Test successful commit
- [ ] Test conflict detection (stale SHA)
- [ ] Test missing fields
- [ ] Test invalid SHA format
- [ ] Test commit message validation

---

### CORE-4: Build FileTree Component

**Priority**: P1 (High)
**Estimated Effort**: 4 hours
**Dependencies**: CORE-1

**Description**:
Create file tree component with hierarchical navigation, expand/collapse, and keyboard support.

**Deliverables**:
- `src/components/FileTree/FileTree.tsx`
- `src/components/FileTree/FileNode.tsx`
- Recursive folder rendering
- Expand/collapse state management
- File selection highlighting
- Keyboard navigation (arrows, enter)
- Loading states

**Acceptance Criteria**:
- [ ] Displays repository file structure
- [ ] Folders expand/collapse on click
- [ ] Files highlight on selection
- [ ] Keyboard navigation works (up, down, enter, escape)
- [ ] Shows loading spinner while fetching
- [ ] Displays file metadata on hover
- [ ] GitHub Spec Kit files have special icons

**Implementation Notes**:
```typescript
interface FileTreeProps {
  repository: string;
  basePath?: string;
  onFileSelect: (path: string) => void;
  selectedFile?: string;
}

export function FileTree({ repository, basePath = '.specify', onFileSelect, selectedFile }: FileTreeProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const { data, isLoading } = useSWR(`/api/files?path=${basePath}`, fetcher);

  // Recursive rendering logic
}
```

**Testing Checklist**:
- [ ] Test folder expansion
- [ ] Test file selection
- [ ] Test keyboard navigation
- [ ] Test empty directory
- [ ] Test loading state

---

### CORE-5: Build MarkdownViewer Component

**Priority**: P1 (High)
**Estimated Effort**: 5 hours
**Dependencies**: CORE-2

**Description**:
Create markdown viewer with GFM rendering, comment indicators, and formatted/raw view modes.

**Deliverables**:
- `src/components/MarkdownViewer/MarkdownViewer.tsx`
- react-markdown integration with remark-gfm
- Syntax highlighting with rehype-highlight
- Comment indicator overlays
- Section-based comment attachment
- Generated table of contents
- View mode toggle (formatted/raw)

**Acceptance Criteria**:
- [ ] Renders markdown with GFM features (tables, task lists, footnotes)
- [ ] Code blocks have syntax highlighting
- [ ] Comment indicators show on sections with comments
- [ ] Clicking section opens comment panel
- [ ] Raw view shows line numbers
- [ ] TOC generated from headers
- [ ] Responsive on mobile

**Implementation Notes**:
```typescript
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';

interface MarkdownViewerProps {
  content: string;
  fileName: string;
  comments?: Comment[];
  onCommentAdd: (comment: CommentCreate) => void;
  viewMode: 'formatted' | 'raw';
}

export function MarkdownViewer({ content, fileName, comments, onCommentAdd, viewMode }: MarkdownViewerProps) {
  if (viewMode === 'raw') {
    return <RawLineView content={content} comments={comments} onCommentAdd={onCommentAdd} />;
  }

  return (
    <div className="prose prose-slate dark:prose-invert max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
      >
        {content}
      </ReactMarkdown>
      <CommentIndicators comments={comments} />
    </div>
  );
}
```

**Testing Checklist**:
- [ ] Test GFM tables
- [ ] Test task lists
- [ ] Test code syntax highlighting
- [ ] Test comment indicators
- [ ] Test view mode switching
- [ ] Test mobile responsive

---

### CORE-6: Build MarkdownEditor Component

**Priority**: P1 (High)
**Estimated Effort**: 6 hours
**Dependencies**: CORE-3

**Description**:
Create markdown editor with CodeMirror, live preview, undo/redo, auto-save, and commit functionality.

**Deliverables**:
- `src/components/MarkdownEditor/MarkdownEditor.tsx`
- CodeMirror 6 integration with markdown mode
- Split-pane layout (editor + preview)
- Undo/redo with 50-state history
- Auto-save to localStorage every 3 seconds
- Formatting toolbar
- Commit message input
- Syntax validation before commit

**Acceptance Criteria**:
- [ ] Editor shows markdown syntax highlighting
- [ ] Live preview updates with 500ms debounce
- [ ] Undo/redo works for 50+ steps (Ctrl+Z, Ctrl+Y)
- [ ] Auto-saves to localStorage every 3 seconds
- [ ] Restores draft on page reload
- [ ] Toolbar provides 20+ formatting options
- [ ] Validates markdown before commit
- [ ] Shows unsaved changes indicator
- [ ] Commit message required (max 500 chars)

**Implementation Notes**:
```typescript
import { EditorView, basicSetup } from 'codemirror';
import { markdown } from '@codemirror/lang-markdown';
import { history, undo, redo } from '@codemirror/commands';

interface MarkdownEditorProps {
  initialContent: string;
  fileName: string;
  onSave: (content: string, message: string) => Promise<void>;
  onCancel: () => void;
}

export function MarkdownEditor({ initialContent, fileName, onSave, onCancel }: MarkdownEditorProps) {
  const [content, setContent] = useState(initialContent);
  const [commitMessage, setCommitMessage] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  // Auto-save effect
  useEffect(() => {
    const timer = setInterval(() => {
      if (hasChanges) {
        localStorage.setItem(`draft-${fileName}`, content);
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [content, hasChanges, fileName]);

  // ... CodeMirror setup
}
```

**Testing Checklist**:
- [ ] Test undo/redo
- [ ] Test auto-save
- [ ] Test draft restoration
- [ ] Test toolbar buttons
- [ ] Test commit validation
- [ ] Test cancel with unsaved changes warning

---

### CORE-7: Build CommentPanel Component

**Priority**: P1 (High)
**Estimated Effort**: 5 hours
**Dependencies**: CORE-2

**Description**:
Create comment panel with CRUD operations, type filtering, and JSON export.

**Deliverables**:
- `src/components/CommentPanel/CommentPanel.tsx`
- `src/components/CommentPanel/CommentItem.tsx`
- `src/components/CommentPanel/CommentForm.tsx`
- Comment type filtering
- Create/edit/delete operations
- Resolve/unresolve functionality
- JSON export feature
- Resizable panel (100px-600px)

**Acceptance Criteria**:
- [ ] Displays all comments for current file
- [ ] Filter by type (Issue, Question, Suggestion, Comment, All)
- [ ] Create comment with type selection
- [ ] Edit own comments
- [ ] Delete own comments (confirmation required)
- [ ] Resolve/unresolve comments
- [ ] Export to JSON with pretty formatting
- [ ] Panel resizable via drag handle
- [ ] Color-coded by comment type
- [ ] Relative timestamps ("2 hours ago")

**Implementation Notes**:
```typescript
interface CommentPanelProps {
  comments: Comment[];
  fileName: string;
  onCommentCreate: (comment: CommentCreate) => Promise<void>;
  onCommentUpdate: (id: string, content: string) => Promise<void>;
  onCommentDelete: (id: string) => Promise<void>;
  onCommentResolve: (id: string) => Promise<void>;
}

export function CommentPanel({ comments, fileName, onCommentCreate, onCommentUpdate, onCommentDelete, onCommentResolve }: CommentPanelProps) {
  const [filterType, setFilterType] = useState<CommentType | 'all'>('all');
  const [panelHeight, setPanelHeight] = useState(300);

  const filteredComments = filterType === 'all'
    ? comments
    : comments.filter(c => c.type === filterType);

  return (
    <div className="border-t border-gray-200 dark:border-gray-700" style={{ height: panelHeight }}>
      <CommentFilters filterType={filterType} onFilterChange={setFilterType} />
      <div className="overflow-y-auto">
        {filteredComments.map(comment => (
          <CommentItem
            key={comment.id}
            comment={comment}
            onUpdate={onCommentUpdate}
            onDelete={onCommentDelete}
            onResolve={onCommentResolve}
          />
        ))}
      </div>
      <ResizeHandle onResize={setPanelHeight} />
    </div>
  );
}
```

**Testing Checklist**:
- [ ] Test comment filtering
- [ ] Test comment creation
- [ ] Test comment editing
- [ ] Test comment deletion
- [ ] Test resolve/unresolve
- [ ] Test JSON export
- [ ] Test panel resizing

---

### CORE-8: Implement Comments API Routes

**Priority**: P1 (High)
**Estimated Effort**: 3 hours
**Dependencies**: SETUP-3

**Description**:
Create API routes for fetching and saving comments as JSON files in repository.

**Deliverables**:
- `src/app/api/comments/route.ts` with GET and POST handlers
- JSON file path: `.specify/reviews/{filename}.comments.json`
- Handle missing comments file (return empty array)
- Conflict detection via SHA
- Proper error handling

**Acceptance Criteria**:
- [ ] GET `/api/comments?file=spec.md` returns comment array
- [ ] Returns empty array if no comments file exists
- [ ] POST `/api/comments` saves comments to JSON file
- [ ] Uses SHA for conflict detection
- [ ] Returns 404 for invalid file parameter
- [ ] JSON formatted with 2-space indentation

**Implementation Notes**:
```typescript
// GET handler
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const file = searchParams.get('file');

  if (!file) {
    return Response.json({ error: 'Missing file parameter' }, { status: 400 });
  }

  const commentsPath = `.specify/reviews/${file}.comments.json`;
  const client = new GitHubClient();

  try {
    const content = await client.getFileContent(commentsPath);
    const comments = JSON.parse(content.content);
    return Response.json({ comments });
  } catch (error) {
    if (error.status === 404) {
      return Response.json({ comments: [] });
    }
    throw error;
  }
}

// POST handler
export async function POST(request: Request) {
  const { file, comments, sha } = await request.json();

  const commentsPath = `.specify/reviews/${file}.comments.json`;
  const content = JSON.stringify(comments, null, 2);

  const client = new GitHubClient();
  const result = await client.commitFile(
    commentsPath,
    content,
    `Update comments for ${file}`,
    sha
  );

  return Response.json({ success: true, sha: result.sha });
}
```

**Testing Checklist**:
- [ ] Test fetching existing comments
- [ ] Test fetching non-existent comments (empty array)
- [ ] Test saving new comments
- [ ] Test updating existing comments
- [ ] Test conflict detection

---

## Advanced Features Tasks

### ADV-1: Implement Keyboard Shortcuts

**Priority**: P2 (Medium)
**Estimated Effort**: 3 hours
**Dependencies**: CORE-4, CORE-5, CORE-6

**Description**:
Add comprehensive keyboard shortcuts for power users.

**Deliverables**:
- `src/hooks/useKeyboardShortcuts.ts` custom hook
- Shortcut definitions and handlers
- Visual shortcut reference (help modal)
- Conflict detection with browser shortcuts

**Keyboard Shortcuts**:
- `F` - Switch to formatted view
- `R` - Switch to raw view
- `E` - Switch to edit mode
- `Ctrl+S` - Save (in edit mode)
- `Ctrl+Z` - Undo
- `Ctrl+Y` - Redo
- `Ctrl+K` - Open command palette
- `Ctrl+/` - Show keyboard shortcuts help
- `Escape` - Close panels/modals
- `Ctrl+F` - Search in document
- `Ctrl+B` - Bold selection
- `Ctrl+I` - Italic selection

**Acceptance Criteria**:
- [ ] All shortcuts work as expected
- [ ] Shortcuts don't conflict with browser defaults
- [ ] Help modal displays all shortcuts
- [ ] Shortcuts disabled in text inputs (except editor)
- [ ] Visual feedback for shortcut activation

**Implementation Notes**:
```typescript
export function useKeyboardShortcuts(handlers: KeyboardShortcutHandlers) {
  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        handlers.onSave?.();
      }
      // ... other shortcuts
    };

    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, [handlers]);
}
```

---

### ADV-2: Add Full-Text Search

**Priority**: P2 (Medium)
**Estimated Effort**: 4 hours
**Dependencies**: CORE-5

**Description**:
Implement full-text search across document with highlight and jump-to-match.

**Deliverables**:
- `src/components/SearchPanel/SearchPanel.tsx`
- Search input with debounced query
- Match highlighting in document
- Previous/next navigation
- Match count display
- Case-sensitive toggle
- Regular expression support

**Acceptance Criteria**:
- [ ] Search input debounced (300ms)
- [ ] Highlights all matches in document
- [ ] Shows match count (e.g., "3 of 15")
- [ ] Previous/next buttons navigate matches
- [ ] Case-sensitive option works
- [ ] Regular expression support
- [ ] Escape closes search panel

**Implementation Notes**:
```typescript
export function SearchPanel({ content, onClose }: SearchPanelProps) {
  const [query, setQuery] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [useRegex, setUseRegex] = useState(false);
  const [currentMatch, setCurrentMatch] = useState(0);

  const matches = useMemo(() => {
    return findMatches(content, query, caseSensitive, useRegex);
  }, [content, query, caseSensitive, useRegex]);

  // ... navigation logic
}
```

---

### ADV-3: Add PDF Export

**Priority**: P2 (Medium)
**Estimated Effort**: 4 hours
**Dependencies**: CORE-5

**Description**:
Implement PDF export with formatted markdown and comment annotations.

**Deliverables**:
- `src/utils/exportToPdf.ts` utility
- PDF generation using jsPDF or react-pdf
- Preserve markdown formatting
- Include comments as annotations
- Syntax highlighting in code blocks
- Page numbering and headers

**Acceptance Criteria**:
- [ ] Export button in viewer
- [ ] PDF preserves markdown formatting
- [ ] Comments included as annotations
- [ ] Code syntax highlighting preserved
- [ ] Page numbers and headers included
- [ ] File named: `{fileName}-{timestamp}.pdf`

**Implementation Notes**:
```typescript
import jsPDF from 'jspdf';

export async function exportToPdf(
  fileName: string,
  content: string,
  comments: Comment[]
): Promise<void> {
  const doc = new jsPDF();

  // Render markdown to PDF
  // Add comments as annotations
  // Add page numbers

  doc.save(`${fileName}-${Date.now()}.pdf`);
}
```

---

### ADV-4: Add Document Outline/TOC

**Priority**: P2 (Medium)
**Estimated Effort**: 3 hours
**Dependencies**: CORE-5

**Description**:
Generate and display table of contents from markdown headers with jump-to-section.

**Deliverables**:
- `src/components/Outline/Outline.tsx`
- Auto-generated TOC from headers (H1-H6)
- Click to jump to section
- Highlight current section
- Collapsible nested sections

**Acceptance Criteria**:
- [ ] TOC generated from all headers
- [ ] Nested structure for H2-H6
- [ ] Clicking jumps to section
- [ ] Current section highlighted
- [ ] Collapsible subsections
- [ ] Responsive on mobile (collapsible)

**Implementation Notes**:
```typescript
interface OutlineItem {
  id: string;
  level: number;
  text: string;
  children: OutlineItem[];
}

export function Outline({ content }: OutlineProps) {
  const outline = useMemo(() => {
    return generateOutline(content);
  }, [content]);

  return (
    <nav className="outline">
      {outline.map(item => (
        <OutlineItem key={item.id} item={item} />
      ))}
    </nav>
  );
}
```

---

### ADV-5: Add Formatting Toolbar

**Priority**: P2 (Medium)
**Estimated Effort**: 4 hours
**Dependencies**: CORE-6

**Description**:
Build comprehensive formatting toolbar for markdown editor.

**Deliverables**:
- `src/components/MarkdownEditor/Toolbar.tsx`
- 20+ formatting buttons
- Icon library (Lucide or Heroicons)
- Insert link/image modals
- Table generator helper
- Keyboard shortcut hints on hover

**Formatting Options**:
- Text: Bold, Italic, Strikethrough
- Headers: H1-H6
- Lists: Ordered, Unordered, Task
- Insert: Link, Image, Code Block, Table, Horizontal Rule
- Blocks: Blockquote, Code Inline
- Special: Undo, Redo, Find/Replace

**Acceptance Criteria**:
- [ ] All formatting buttons work
- [ ] Icons display correctly
- [ ] Tooltip shows keyboard shortcut
- [ ] Link/image modal for URLs
- [ ] Table generator (rows x columns)
- [ ] Works with text selection

**Implementation Notes**:
```typescript
interface ToolbarProps {
  editor: EditorView;
}

export function Toolbar({ editor }: ToolbarProps) {
  const insertMarkdown = (before: string, after: string = '') => {
    const selection = editor.state.selection.main;
    const selectedText = editor.state.sliceDoc(selection.from, selection.to);
    editor.dispatch({
      changes: {
        from: selection.from,
        to: selection.to,
        insert: `${before}${selectedText}${after}`,
      },
    });
  };

  return (
    <div className="toolbar flex gap-2 p-2 border-b">
      <button onClick={() => insertMarkdown('**', '**')} title="Bold (Ctrl+B)">
        <BoldIcon />
      </button>
      {/* ... other buttons */}
    </div>
  );
}
```

---

### ADV-6: Add Markdown Validation

**Priority**: P2 (Medium)
**Estimated Effort**: 3 hours
**Dependencies**: CORE-6

**Description**:
Implement markdown syntax validation and broken link detection before commit.

**Deliverables**:
- `src/utils/validateMarkdown.ts` utility
- Syntax validation (check for malformed markdown)
- Link validation (check for broken internal links)
- Warning/error display in editor
- Option to commit despite warnings

**Validation Rules**:
- Unclosed code blocks
- Malformed links/images
- Broken internal links (within repository)
- Empty headers
- Duplicate header IDs
- Table syntax errors

**Acceptance Criteria**:
- [ ] Validates markdown on commit attempt
- [ ] Shows warnings/errors in modal
- [ ] Distinguishes errors (block commit) vs. warnings (allow commit)
- [ ] Checks internal links against repository files
- [ ] Displays line numbers for issues
- [ ] Option to "Commit anyway" for warnings

**Implementation Notes**:
```typescript
interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export function validateMarkdown(content: string, repository: string): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  // Check for unclosed code blocks
  const codeBlockCount = (content.match(/```/g) || []).length;
  if (codeBlockCount % 2 !== 0) {
    errors.push({
      line: findUnclosedCodeBlock(content),
      message: 'Unclosed code block',
    });
  }

  // Check for broken internal links
  const internalLinks = extractInternalLinks(content);
  for (const link of internalLinks) {
    const exists = await checkFileExists(repository, link);
    if (!exists) {
      warnings.push({
        line: findLinkLine(content, link),
        message: `Broken link: ${link}`,
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
```

---

## Documentation Tasks

### DOC-1: Write Comprehensive README

**Priority**: P1 (High)
**Estimated Effort**: 4 hours
**Dependencies**: All core features completed

**Description**:
Create detailed README with setup instructions, features, usage guide, and troubleshooting.

**Deliverables**:
- `README.md` with sections:
  - Project overview
  - Features list
  - Prerequisites
  - Installation instructions
  - Configuration (environment variables)
  - Usage guide
  - Keyboard shortcuts reference
  - Troubleshooting
  - Contributing guidelines
  - License

**Acceptance Criteria**:
- [ ] Clear project description
- [ ] Step-by-step setup instructions (<5 minutes)
- [ ] Environment variable documentation
- [ ] Screenshots of key features
- [ ] Keyboard shortcuts table
- [ ] Common issues and solutions
- [ ] Links to GitHub Spec Kit methodology

**Example Structure**:
```markdown
# GitHub Spec Kit Editor

Universal web-based specification viewer and editor for GitHub Spec Kit methodology.

## Features

- 🔍 Browse repository specifications
- ✏️ Edit with live preview
- 💬 Inline commenting
- ⌨️ Keyboard shortcuts
- 🔄 Git version control

## Setup

### Prerequisites
- Node.js 18+
- GitHub Personal Access Token with Contents (read/write) permissions

### Installation
...
```

---

### DOC-2: Create Developer Guide

**Priority**: P2 (Medium)
**Estimated Effort**: 3 hours
**Dependencies**: DOC-1

**Description**:
Write developer documentation for contributing to the project.

**Deliverables**:
- `CONTRIBUTING.md` with:
  - Development setup
  - Project structure
  - Component architecture
  - API route documentation
  - Testing guidelines
  - PR process
  - Code style guide

**Acceptance Criteria**:
- [ ] Development environment setup instructions
- [ ] Component hierarchy diagram
- [ ] API route specifications
- [ ] Testing strategy and commands
- [ ] Code review checklist
- [ ] Git workflow (branching, commits)

---

### DOC-3: Create User Guide

**Priority**: P2 (Medium)
**Estimated Effort**: 2 hours
**Dependencies**: DOC-1

**Description**:
Write end-user documentation for using the editor.

**Deliverables**:
- `docs/USER_GUIDE.md` with:
  - Getting started
  - Viewing specifications
  - Adding comments
  - Editing specifications
  - Keyboard shortcuts
  - Best practices

**Acceptance Criteria**:
- [ ] Step-by-step tutorials
- [ ] Annotated screenshots
- [ ] Video walkthrough (optional)
- [ ] Tips and tricks section
- [ ] FAQ

---

## Deployment & Operations Tasks

### DEPLOY-1: Configure Vercel Deployment

**Priority**: P0 (Critical)
**Estimated Effort**: 2 hours
**Dependencies**: All core features completed

**Description**:
Set up Vercel project with environment variables and deployment configuration.

**Deliverables**:
- Vercel project created
- Environment variables configured
- `vercel.json` with custom configuration
- Custom domain setup (optional)
- Preview deployments enabled

**Acceptance Criteria**:
- [ ] Vercel project connected to GitHub repository
- [ ] Environment variables set: GITHUB_TOKEN, GITHUB_REPO, GITHUB_PATH
- [ ] Production deployment successful
- [ ] Preview deployments work for PRs
- [ ] Custom domain configured (if applicable)
- [ ] HTTPS enforced

**Implementation Notes**:
```json
// vercel.json
{
  "framework": "nextjs",
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "env": {
    "GITHUB_TOKEN": "@github_token",
    "GITHUB_REPO": "@github_repo",
    "GITHUB_PATH": "@github_path"
  }
}
```

**Deployment Commands**:
```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy to production
vercel --prod

# Set environment variables
vercel env add GITHUB_TOKEN production
vercel env add GITHUB_REPO production
vercel env add GITHUB_PATH production
```

---

### DEPLOY-2: Set Up Monitoring and Analytics

**Priority**: P2 (Medium)
**Estimated Effort**: 2 hours
**Dependencies**: DEPLOY-1

**Description**:
Configure Vercel Analytics and error logging for production monitoring.

**Deliverables**:
- Vercel Analytics enabled
- Error logging configured
- Performance monitoring dashboard
- GitHub API rate limit monitoring

**Acceptance Criteria**:
- [ ] Vercel Analytics enabled in dashboard
- [ ] Web Vitals tracked (LCP, FID, CLS)
- [ ] Error logging captures client/server errors
- [ ] API rate limit logged and alerted
- [ ] Performance metrics visible in dashboard

**Implementation Notes**:
```typescript
// src/app/layout.tsx
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

---

## Task Summary

### By Priority

**P0 (Critical) - 7 tasks**:
- SETUP-1, SETUP-2, SETUP-3
- CORE-1, CORE-2, CORE-3
- DEPLOY-1

**P1 (High) - 6 tasks**:
- CORE-4, CORE-5, CORE-6, CORE-7, CORE-8
- DOC-1

**P2 (Medium) - 9 tasks**:
- ADV-1, ADV-2, ADV-3, ADV-4, ADV-5, ADV-6
- DOC-2, DOC-3
- DEPLOY-2

**P3 (Low) - 0 tasks** (future enhancements)

### By Estimated Effort

**Total: 72 hours (~2 weeks for 1 developer)**

- Setup: 5 hours
- Core: 32 hours
- Advanced: 21 hours
- Documentation: 9 hours
- Deployment: 4 hours

### Critical Path

```
SETUP-1 (2h)
  ↓
SETUP-2 (1h) + SETUP-3 (2h)
  ↓
CORE-1 (3h) + CORE-2 (2h) + CORE-3 (3h) + CORE-8 (3h)
  ↓
CORE-4 (4h) + CORE-5 (5h) + CORE-6 (6h) + CORE-7 (5h)
  ↓
DOC-1 (4h)
  ↓
DEPLOY-1 (2h)
```

**Critical path duration: ~42 hours (1 week with parallelization)**

---

## Implementation Phases

### Phase 1: Foundation (Week 1)

**Goal**: MVP with basic viewing and commenting
**Tasks**: SETUP-1, SETUP-2, SETUP-3, CORE-1, CORE-2, CORE-4, CORE-5, CORE-7, CORE-8
**Deliverables**:
- Repository configuration
- File tree navigation
- Markdown viewing (formatted/raw)
- Comment system (CRUD)

### Phase 2: Editing (Week 2)

**Goal**: Full editing capabilities
**Tasks**: CORE-3, CORE-6, ADV-5, ADV-6
**Deliverables**:
- Markdown editor with live preview
- Formatting toolbar
- Undo/redo, auto-save
- Validation and commit

### Phase 3: Polish (Week 3)

**Goal**: Enhanced UX and documentation
**Tasks**: ADV-1, ADV-2, ADV-3, ADV-4, DOC-1, DOC-2, DOC-3
**Deliverables**:
- Keyboard shortcuts
- Search functionality
- PDF export
- Document outline
- Comprehensive documentation

### Phase 4: Deployment (Week 4)

**Goal**: Production deployment and monitoring
**Tasks**: DEPLOY-1, DEPLOY-2
**Deliverables**:
- Vercel production deployment
- Monitoring and analytics
- Custom domain setup

---

## Next Steps

1. Review and approve task breakdown
2. Create GitHub issues for each task
3. Assign tasks to developers
4. Begin Phase 1 implementation
5. Schedule weekly progress reviews

---

**Tasks Status**: Ready for implementation
**Total Estimated Effort**: 72 hours
**Target Completion**: 4 weeks (1 developer) or 2 weeks (2 developers)
**Review Date**: 2025-11-09
