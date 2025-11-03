'use client';

import { useState, useEffect } from 'react';
import FileTree from '@/components/FileTree';
import MarkdownViewer from '@/components/MarkdownViewer';
import CommentPanel from '@/components/CommentPanel';
import { FileNode, Comment, Reply, CommentsFile } from '@/types';

export default function Home() {
  const [files, setFiles] = useState<FileNode[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState<Comment[]>([]);
  const [showCommentPanel, setShowCommentPanel] = useState(false);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);

  useEffect(() => {
    // Load file tree
    fetch('/api/files')
      .then((res) => res.json())
      .then((data) => {
        setFiles(data.files);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load file tree:', err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!selectedFile) {
      setFileContent(null);
      setComments([]);
      return;
    }

    // Load selected file content
    setLoading(true);
    fetch(`/api/files/content?path=${encodeURIComponent(selectedFile)}`)
      .then((res) => res.json())
      .then((data) => {
        setFileContent(data.content);
        setLoading(false);

        // Try to load comments for this file
        loadComments(selectedFile);
      })
      .catch((err) => {
        console.error('Failed to load file content:', err);
        setFileContent(null);
        setLoading(false);
      });
  }, [selectedFile]);

  const loadComments = async (filePath: string) => {
    // Generate comments file path
    const commentsPath = filePath.replace('.md', '.comments.json');
    const commentsFullPath = `reviews/${commentsPath}`;

    try {
      const res = await fetch(`/api/files/content?path=${encodeURIComponent(commentsFullPath)}`);
      if (res.ok) {
        const data = await res.json();
        const commentsFile: CommentsFile = JSON.parse(data.content);
        setComments(commentsFile.comments || []);
      } else {
        // No comments file yet
        setComments([]);
      }
    } catch (err) {
      // No comments yet
      setComments([]);
    }
  };

  const handleAddComment = (line: number) => {
    setSelectedLine(line);
    setShowCommentPanel(true);
  };

  const handleShowComments = (line: number) => {
    setSelectedLine(line);
    setShowCommentPanel(true);
  };

  const handleAddCommentSubmit = (comment: Omit<Comment, 'id' | 'timestamp'>) => {
    const newComment: Comment = {
      ...comment,
      id: `comment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
    };

    setComments([...comments, newComment]);
  };

  const handleAddReply = (commentId: string, reply: Omit<Reply, 'timestamp'>) => {
    const updatedComments = comments.map((comment) => {
      if (comment.id === commentId) {
        const newReply: Reply = {
          ...reply,
          timestamp: new Date().toISOString(),
        };
        return {
          ...comment,
          replies: [...(comment.replies || []), newReply],
        };
      }
      return comment;
    });

    setComments(updatedComments);
  };

  const handleResolve = (commentId: string) => {
    const updatedComments = comments.map((comment) => {
      if (comment.id === commentId) {
        return { ...comment, resolved: true };
      }
      return comment;
    });

    setComments(updatedComments);
  };

  const handleExportComments = () => {
    if (!selectedFile) return;

    const commentsFile: CommentsFile = {
      version: '1.0',
      specFile: selectedFile,
      lastUpdated: new Date().toISOString(),
      comments,
    };

    const jsonString = JSON.stringify(commentsFile, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedFile.replace('.md', '.comments.json')}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-[calc(100vh-9rem)] relative">
      {/* Left Sidebar - File Tree */}
      <aside className="w-80 flex-shrink-0">
        <FileTree
          files={files}
          onFileSelect={setSelectedFile}
          selectedFile={selectedFile}
        />
      </aside>

      {/* Main Content - Markdown Viewer */}
      <main className="flex-grow bg-white overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-nsq-navy mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading...</p>
            </div>
          </div>
        ) : !selectedFile ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center max-w-md px-6">
              <svg
                className="w-24 h-24 mx-auto text-gray-300 mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <h2 className="text-2xl font-bold text-gray-700 mb-2">
                Welcome to Specs Viewer
              </h2>
              <p className="text-gray-500">
                Select a specification document from the left sidebar to begin reviewing
              </p>
            </div>
          </div>
        ) : fileContent ? (
          <div className="p-8">
            <div className="max-w-5xl mx-auto">
              {/* File Header */}
              <div className="mb-6 pb-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-nsq-navy mb-2">
                    {selectedFile.split('/').pop()?.replace('.md', '')}
                  </h1>
                  <p className="text-sm text-gray-500">{selectedFile}</p>
                </div>
                <button
                  onClick={() => {
                    setSelectedLine(null);
                    setShowCommentPanel(!showCommentPanel);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-nsq-yellow hover:bg-nsq-yellow-hover text-nsq-navy font-semibold rounded transition-colors"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {comments.length > 0 ? `${comments.length} Comments` : 'Add Comments'}
                </button>
              </div>

              {/* Markdown Viewer with Line Numbers */}
              <MarkdownViewer
                content={fileContent}
                filePath={selectedFile}
                comments={comments}
                onAddComment={handleAddComment}
                onShowComments={handleShowComments}
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-gray-500">
              <p>Failed to load file content</p>
            </div>
          </div>
        )}
      </main>

      {/* Comment Panel */}
      {showCommentPanel && (
        <CommentPanel
          comments={comments}
          selectedLine={selectedLine}
          onClose={() => {
            setShowCommentPanel(false);
            setSelectedLine(null);
          }}
          onAddComment={handleAddCommentSubmit}
          onAddReply={handleAddReply}
          onResolve={handleResolve}
          onExportComments={handleExportComments}
        />
      )}
    </div>
  );
}
