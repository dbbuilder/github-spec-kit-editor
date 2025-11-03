# GitHub Spec Kit Editor

Universal web-based specification viewer and editor for GitHub Spec Kit projects. Enables collaborative review, inline commenting, and version control for specification-driven development (SDD) workflows.

## Features

### 🔄 Repository Agnostic
- Works with **any** GitHub repository using Spec Kit methodology
- Dynamic configuration via environment variables
- No hardcoded project paths

### 📄 Three View Modes
- **Formatted** - Beautiful markdown rendering with section-based hover commenting
- **Edit** - Split-pane editor with live preview and advanced features
- **Raw** - Line-by-line view with clickable line numbers for precise commenting

### ✏️ Advanced Editor
- **Undo/Redo** - 50-state history buffer (Ctrl+Z / Ctrl+Y)
- **Auto-Save** - Drafts saved to localStorage every 3 seconds
- **Validation** - Real-time markdown syntax checking
- **Custom Commits** - Meaningful commit messages (Ctrl+S)
- **Keyboard Shortcuts** - Ctrl+B (Bold), Ctrl+I (Italic), Ctrl+K (Link), etc.
- **Enhanced Toolbar** - 20+ formatting tools

### 💬 Collaborative Commenting
- **Comment Types** - Issue, Question, Suggestion, Comment
- **Section-Based** - Hover over sections in formatted view to add comments
- **Line-Based** - Click line numbers in raw view for precise commenting
- **Jump to Line** - Smooth scrolling with highlighting
- **Resizable Panel** - Drag to adjust comment panel height (100-600px)
- **Color-Coded** - Visual distinction between comment types

### 🔐 Git-First Version Control
- All changes versioned through Git with custom commit messages
- GitHub API integration for read/write
- Comments stored as JSON in `.specify/reviews/`
- Zero local state - GitHub as single source of truth

## Quick Start

### 1. Prerequisites
- Node.js 18+ and npm
- GitHub Personal Access Token with Contents (read/write) permission
- GitHub repository with `.specify/` directory structure

### 2. Installation

```bash
# Clone the repository
git clone https://github.com/dbbuilder/github-spec-kit-editor.git
cd github-spec-kit-editor

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Add your GitHub token to .env.local
GITHUB_TOKEN=your_github_personal_access_token_here
GITHUB_REPO=owner/repository
GITHUB_PATH=.specify
```

### 3. Development Server

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001)

### 4. Production Build

```bash
npm run build
npm start
```

## Configuration

### Environment Variables

Create `.env.local` with the following variables:

```env
# Required: GitHub Personal Access Token
# Create at: https://github.com/settings/tokens?type=beta
# Permissions needed: Contents (read/write), Metadata (read)
GITHUB_TOKEN=github_pat_your_token_here

# Optional: Target repository (default: dbbuilder/github-spec-kit-editor)
GITHUB_REPO=owner/repository

# Optional: Path to specs within repository (default: .specify)
GITHUB_PATH=.specify

# Optional: Application name
NEXT_PUBLIC_APP_NAME="GitHub Spec Kit Editor"
```

### GitHub Personal Access Token

**For Fine-Grained Tokens (Recommended):**

1. Go to https://github.com/settings/tokens?type=beta
2. Click "Generate new token"
3. Name it: `spec-kit-editor`
4. Repository access: Select specific repositories
5. Permissions:
   - ✅ **Contents: Read and write** (required for editing)
   - ✅ **Metadata: Read-only** (automatic)
6. Generate token and copy it immediately

## Usage

### Viewing Specifications

1. Navigate file tree on left sidebar
2. Click any `.md` file to view
3. Toggle between "Formatted", "Edit", and "Raw" views

### Adding Comments

**In Formatted View:**
- Hover over any section to reveal 💬 button on left side
- Click to add comment to that section

**In Raw View:**
- Click any line number to add comment to that line
- Fill in author name, comment type, and text
- Optionally add external reference links

### Editing Specifications

1. Click **"✏️ Edit"** button
2. Use formatting toolbar or keyboard shortcuts
3. Edit in left pane, see live preview in right pane
4. Changes auto-save to localStorage every 3 seconds
5. Click **"💾 Save to GitHub"** or press Ctrl+S
6. Enter commit message (or use default)
7. Changes committed to GitHub automatically

### Keyboard Shortcuts

- `Ctrl+B` - Bold
- `Ctrl+I` - Italic
- `Ctrl+K` - Insert Link
- `Ctrl+S` - Save to GitHub
- `Ctrl+Z` - Undo (up to 50 states)
- `Ctrl+Y` - Redo

### Exporting Comments

1. Click **"Export Comments JSON"** button
2. File downloads as `{filename}.comments.json`
3. Move to `{repo}/.specify/reviews/`
4. Commit and push to GitHub
5. Comments appear on next page load

## Project Structure

```
github-spec-kit-editor/
├── .specify/                    # GitHub Spec Kit files
│   ├── memory/
│   │   ├── constitution.md      # Project governance
│   │   ├── spec.md             # Product requirements
│   │   ├── plan.md             # Technical implementation plan
│   │   └── tasks.md            # Implementation tasks
│   └── reviews/
│       └── *.comments.json     # Comment files
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API routes
│   │   │   ├── files/         # File tree and content
│   │   │   └── comments/      # Comment operations
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Home page
│   ├── components/            # React components
│   │   ├── FileTree.tsx       # File navigation
│   │   ├── MarkdownViewer.tsx # Main viewer with 3 modes
│   │   ├── MarkdownEditor.tsx # Split-pane editor
│   │   ├── MarkdownToolbar.tsx # Formatting toolbar
│   │   ├── CommentPanel.tsx   # Resizable comments panel
│   │   └── FormattedMarkdownWithComments.tsx # Section commenting
│   └── types/                 # TypeScript types
├── public/                    # Static assets
├── .env.example              # Environment template
├── .env.local                # Local environment (gitignored)
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.js
```

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod

# Add environment variables via CLI
echo "your_token" | vercel env add GITHUB_TOKEN production
echo "owner/repo" | vercel env add GITHUB_REPO production
echo ".specify" | vercel env add GITHUB_PATH production
```

Or add environment variables via Vercel dashboard:
- Go to project settings → Environment Variables
- Add `GITHUB_TOKEN`, `GITHUB_REPO`, `GITHUB_PATH`
- Redeploy

### Other Platforms

The application is a standard Next.js app and can be deployed to:
- Netlify
- AWS Amplify
- DigitalOcean App Platform
- Self-hosted with Docker

Ensure environment variables are set in your deployment platform.

## Documentation

- **Constitution**: `.specify/memory/constitution.md` - Project governance and principles
- **Specification**: `.specify/memory/spec.md` - Comprehensive product requirements
- **Plan**: `.specify/memory/plan.md` - Technical implementation plan
- **Tasks**: `.specify/memory/tasks.md` - Implementation task breakdown
- **Requirements**: `REQUIREMENTS.md` - High-level requirements summary
- **Architecture**: `ARCHITECTURE.md` - System architecture overview
- **TODO**: `TODO.md` - Active development tasks

## Contributing

We welcome contributions! Please see:
- GitHub Spec Kit methodology in `.specify/memory/`
- Open issues for planned features
- Submit PRs following the specification

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 3 + Typography plugin
- **Markdown**: react-markdown + remark-gfm
- **API**: GitHub Contents API
- **Deployment**: Vercel (serverless)
- **Storage**: GitHub (no database)

## License

MIT License - See LICENSE file for details

## Support

- **Issues**: https://github.com/dbbuilder/github-spec-kit-editor/issues
- **Discussions**: https://github.com/dbbuilder/github-spec-kit-editor/discussions
- **Email**: support@dbbuilder.io

## Acknowledgments

Built with [GitHub Spec Kit](https://github.com/dbbuilder/github-spec-kit) methodology for specification-driven development.

---

**Made with ❤️ by dbbuilder Team**
