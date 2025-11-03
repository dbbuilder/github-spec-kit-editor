import { NextResponse } from 'next/server';

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_REPO = process.env.GITHUB_REPO || 'dbbuilder/github-spec-kit-editor';
const GITHUB_PATH = process.env.GITHUB_PATH || '.specify';

async function fetchGitHubFile(path: string): Promise<string | null> {
  const url = `https://api.github.com/repos/${GITHUB_REPO}/contents/${path}`;

  const headers: HeadersInit = {
    'Accept': 'application/vnd.github.v3.raw', // Get raw content directly
  };

  if (GITHUB_TOKEN) {
    headers['Authorization'] = `token ${GITHUB_TOKEN}`;
  }

  const response = await fetch(url, {
    headers,
    // Add caching for better performance
    next: { revalidate: 60 } // Revalidate every 60 seconds
  });

  if (!response.ok) {
    // Return null for 404 (file doesn't exist) - this is expected for comments files that don't exist yet
    if (response.status === 404) {
      return null;
    }
    throw new Error(`GitHub API error: ${response.status}`);
  }

  return response.text();
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const path = searchParams.get('path');

  if (!path) {
    return NextResponse.json(
      {
        success: false,
        error: 'Path parameter is required',
      },
      { status: 400 }
    );
  }

  // Security check: prevent directory traversal
  if (path.includes('..') || path.startsWith('/')) {
    return NextResponse.json(
      {
        success: false,
        error: 'Invalid path',
      },
      { status: 400 }
    );
  }

  try {
    const fullPath = `${GITHUB_PATH}/${path}`;
    const content = await fetchGitHubFile(fullPath);

    // If file doesn't exist (404), return success with null content
    // This is expected for comment files that haven't been created yet
    if (content === null) {
      return NextResponse.json({
        success: true,
        content: null,
        path,
        exists: false,
      });
    }

    return NextResponse.json({
      success: true,
      content,
      path,
      exists: true,
    });
  } catch (error) {
    console.error('Error reading file from GitHub:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to read file from GitHub',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
