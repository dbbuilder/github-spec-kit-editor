import { NextRequest, NextResponse } from 'next/server';

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_REPO = process.env.GITHUB_REPO || 'dbbuilder/github-spec-kit-editor';
const GITHUB_PATH = process.env.GITHUB_PATH || '.specify';
const GITHUB_API_BASE = 'https://api.github.com';

interface CommitRequest {
  path: string;
  content: string;
  message: string;
}

export async function POST(request: NextRequest) {
  try {
    if (!GITHUB_TOKEN) {
      return NextResponse.json(
        { error: 'GitHub token not configured' },
        { status: 500 }
      );
    }

    const body: CommitRequest = await request.json();
    const { path, content, message } = body;

    if (!path || !content || !message) {
      return NextResponse.json(
        { error: 'Missing required fields: path, content, message' },
        { status: 400 }
      );
    }

    // Prepend GITHUB_PATH to the relative path
    const fullPath = `${GITHUB_PATH}/${path}`;

    // Step 1: Get current file SHA (required for updating)
    const getFileUrl = `${GITHUB_API_BASE}/repos/${GITHUB_REPO}/contents/${fullPath}`;
    const getFileResponse = await fetch(getFileUrl, {
      headers: {
        'Authorization': `token ${GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json',
      },
    });

    if (!getFileResponse.ok && getFileResponse.status !== 404) {
      throw new Error(`Failed to get file info: ${getFileResponse.status}`);
    }

    let sha: string | undefined;
    if (getFileResponse.status === 200) {
      const fileData = await getFileResponse.json();
      sha = fileData.sha;
    }

    // Step 2: Create/Update file with commit
    const updateFileUrl = `${GITHUB_API_BASE}/repos/${GITHUB_REPO}/contents/${fullPath}`;
    const updateResponse = await fetch(updateFileUrl, {
      method: 'PUT',
      headers: {
        'Authorization': `token ${GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        content: Buffer.from(content).toString('base64'),
        sha, // Include SHA if updating existing file
        branch: 'main', // or 'master', depending on your repo
      }),
    });

    if (!updateResponse.ok) {
      const errorData = await updateResponse.json();
      throw new Error(`Failed to commit: ${JSON.stringify(errorData)}`);
    }

    const result = await updateResponse.json();

    return NextResponse.json({
      success: true,
      commit: result.commit,
      content: result.content,
    });
  } catch (error) {
    console.error('Commit error:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to commit changes',
      },
      { status: 500 }
    );
  }
}
