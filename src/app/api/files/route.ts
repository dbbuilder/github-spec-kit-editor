import { NextResponse } from 'next/server';
import { FileNode } from '@/types';

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_REPO = process.env.GITHUB_REPO || 'dbbuilder/github-spec-kit-editor';
const GITHUB_PATH = process.env.GITHUB_PATH || '.specify';

async function fetchGitHubDirectory(path: string): Promise<any[]> {
  const url = `https://api.github.com/repos/${GITHUB_REPO}/contents/${path}`;

  const headers: HeadersInit = {
    'Accept': 'application/vnd.github.v3+json',
  };

  if (GITHUB_TOKEN) {
    headers['Authorization'] = `token ${GITHUB_TOKEN}`;
  }

  const response = await fetch(url, { headers });

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status}`);
  }

  return response.json();
}

async function buildFileTree(dirPath: string, basePath: string = ''): Promise<FileNode[]> {
  const nodes: FileNode[] = [];

  try {
    const entries = await fetchGitHubDirectory(dirPath);

    for (const entry of entries) {
      const relativePath = basePath ? `${basePath}/${entry.name}` : entry.name;

      // Skip hidden files
      if (entry.name.startsWith('.')) {
        continue;
      }

      if (entry.type === 'dir') {
        const children = await buildFileTree(`${dirPath}/${entry.name}`, relativePath);
        nodes.push({
          name: entry.name,
          path: relativePath,
          type: 'directory',
          children: children.length > 0 ? children : undefined,
        });
      } else if (entry.type === 'file') {
        nodes.push({
          name: entry.name,
          path: relativePath,
          type: 'file',
        });
      }
    }

    // Sort: directories first, then files, alphabetically
    nodes.sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === 'directory' ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });
  } catch (error) {
    console.error('Error building file tree:', error);
  }

  return nodes;
}

export async function GET() {
  try {
    const files = await buildFileTree(GITHUB_PATH);

    return NextResponse.json({
      success: true,
      files,
    });
  } catch (error) {
    console.error('Error reading file tree:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to read file tree from GitHub',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
