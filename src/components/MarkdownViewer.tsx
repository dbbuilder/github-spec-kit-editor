'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import MarkdownToolbar from './MarkdownToolbar';
import FormattedMarkdownWithComments from './FormattedMarkdownWithComments';
import { Comment, MarkdownLine } from '@/types';

interface MarkdownViewerProps {
  content: string;
  filePath: string;
  comments: Comment[];
  onAddComment: (line: number) => void;
  onShowComments: (line: number) => void;
}

interface HistoryState {
  content: string;
  cursorPosition: number;
}

interface ValidationIssue {
  line: number;
  message: string;
  severity: 'error' | 'warning';
}

export default function MarkdownViewer({
  content,
  filePath,
  comments,
  onAddComment,
  onShowComments,
}: MarkdownViewerProps) {
  const [lines, setLines] = useState<MarkdownLine[]>([]);
  const [viewMode, setViewMode] = useState<'formatted' | 'edit' | 'raw'>('formatted');
  const [editContent, setEditContent] = useState(content);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [commentsPanelHeight, setCommentsPanelHeight] = useState(200);
  const [isDragging, setIsDragging] = useState(false);
  const [showCommitDialog, setShowCommitDialog] = useState(false);
  const [commitMessage, setCommitMessage] = useState('');
  const [validationIssues, setValidationIssues] = useState<ValidationIssue[]>([]);
  const [showValidation, setShowValidation] = useState(false);
  const [highlightedLine, setHighlightedLine] = useState<number | null>(null);

  // Undo/Redo state
  const [history, setHistory] = useState<HistoryState[]>([{ content, cursorPosition: 0 }]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [isUndoRedo, setIsUndoRedo] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dragStartY = useRef(0);
  const dragStartHeight = useRef(0);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lineRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  // Auto-save to localStorage
  useEffect(() => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(() => {
      if (hasChanges) {
        const draftKey = `draft_${filePath}`;
        localStorage.setItem(draftKey, editContent);
        localStorage.setItem(`${draftKey}_timestamp`, new Date().toISOString());
        console.log('Draft auto-saved to localStorage');
      }
    }, 3000); // Auto-save after 3 seconds of inactivity

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [editContent, hasChanges, filePath]);

  // Load draft from localStorage on mount
  useEffect(() => {
    const draftKey = `draft_${filePath}`;
    const savedDraft = localStorage.getItem(draftKey);
    const savedTimestamp = localStorage.getItem(`${draftKey}_timestamp`);

    if (savedDraft && savedDraft !== content) {
      const timestamp = savedTimestamp ? new Date(savedTimestamp).toLocaleString() : 'unknown time';
      if (confirm(`Found unsaved draft from ${timestamp}. Load it?`)) {
        setEditContent(savedDraft);
      } else {
        // Clear the draft if user doesn't want it
        localStorage.removeItem(draftKey);
        localStorage.removeItem(`${draftKey}_timestamp`);
      }
    }
  }, [filePath, content]);

  // Track changes
  useEffect(() => {
    setHasChanges(editContent !== content);
  }, [editContent, content]);

  // Update lines when content or comments change
  useEffect(() => {
    const contentLines = content.split('\n');
    const lineObjects: MarkdownLine[] = contentLines.map((line, index) => {
      const lineNumber = index + 1;
      const lineComments = comments.filter((c) => c.line === lineNumber);

      return {
        lineNumber,
        content: line,
        hasComment: lineComments.length > 0,
        commentCount: lineComments.length,
      };
    });

    setLines(lineObjects);
  }, [content, comments]);

  // Clear highlight after 3 seconds
  useEffect(() => {
    if (highlightedLine !== null) {
      const timer = setTimeout(() => setHighlightedLine(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [highlightedLine]);

  // Validate markdown syntax
  const validateMarkdown = useCallback((text: string): ValidationIssue[] => {
    const issues: ValidationIssue[] = [];
    const lines = text.split('\n');

    lines.forEach((line, index) => {
      const lineNum = index + 1;

      // Check for unmatched bold markers
      const boldCount = (line.match(/\*\*/g) || []).length;
      if (boldCount % 2 !== 0) {
        issues.push({
          line: lineNum,
          message: 'Unmatched bold marker (**)',
          severity: 'warning',
        });
      }

      // Check for unmatched italic markers
      const italicCount = (line.match(/(?<!\*)\*(?!\*)/g) || []).length;
      if (italicCount % 2 !== 0) {
        issues.push({
          line: lineNum,
          message: 'Unmatched italic marker (*)',
          severity: 'warning',
        });
      }

      // Check for unmatched code backticks
      const backtickCount = (line.match(/`/g) || []).length;
      if (backtickCount % 2 !== 0) {
        issues.push({
          line: lineNum,
          message: 'Unmatched code backtick (`)',
          severity: 'warning',
        });
      }

      // Check for unclosed links
      if (line.includes('[') && !line.includes(']')) {
        issues.push({
          line: lineNum,
          message: 'Unclosed link bracket [',
          severity: 'error',
        });
      }

      // Check for malformed links
      if (line.includes('](') && !line.includes('[')) {
        issues.push({
          line: lineNum,
          message: 'Malformed link - missing opening bracket [',
          severity: 'error',
        });
      }
    });

    return issues;
  }, []);

  // Validate on content change
  useEffect(() => {
    if (viewMode === 'edit') {
      const issues = validateMarkdown(editContent);
      setValidationIssues(issues);
    }
  }, [editContent, viewMode, validateMarkdown]);

  // Add to history for undo/redo
  const addToHistory = useCallback((newContent: string, cursorPos: number) => {
    if (isUndoRedo) return; // Don't add to history during undo/redo

    setHistory((prev) => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push({ content: newContent, cursorPosition: cursorPos });

      // Limit history to 50 states
      if (newHistory.length > 50) {
        newHistory.shift();
        return newHistory;
      }
      return newHistory;
    });
    setHistoryIndex((prev) => Math.min(prev + 1, 49));
  }, [historyIndex, isUndoRedo]);

  // Undo
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      setIsUndoRedo(true);
      const newIndex = historyIndex - 1;
      const state = history[newIndex];
      setEditContent(state.content);
      setHistoryIndex(newIndex);

      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.setSelectionRange(state.cursorPosition, state.cursorPosition);
        }
        setIsUndoRedo(false);
      }, 0);
    }
  }, [historyIndex, history]);

  // Redo
  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setIsUndoRedo(true);
      const newIndex = historyIndex + 1;
      const state = history[newIndex];
      setEditContent(state.content);
      setHistoryIndex(newIndex);

      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.setSelectionRange(state.cursorPosition, state.cursorPosition);
        }
        setIsUndoRedo(false);
      }, 0);
    }
  }, [historyIndex, history]);

  // Handle jump to line from comments
  const handleJumpToLine = useCallback((line: number) => {
    setViewMode('raw'); // Switch to raw view to show line numbers
    setHighlightedLine(line);

    // Scroll to the line
    setTimeout(() => {
      const lineElement = lineRefs.current[line];
      if (lineElement) {
        lineElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  }, []);

  // Update onShowComments to use handleJumpToLine
  useEffect(() => {
    // This allows parent to trigger line highlighting
    const handleShowCommentsWithHighlight = (line: number) => {
      handleJumpToLine(line);
      onShowComments(line);
    };

    // Store the wrapped function for use
    (window as any).__markdownViewerJumpToLine = handleJumpToLine;

    return () => {
      delete (window as any).__markdownViewerJumpToLine;
    };
  }, [handleJumpToLine, onShowComments]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (viewMode !== 'edit') return;

      // Ctrl+Z - Undo
      if (e.ctrlKey && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
      // Ctrl+Shift+Z or Ctrl+Y - Redo
      else if ((e.ctrlKey && e.shiftKey && e.key === 'Z') || (e.ctrlKey && e.key === 'y')) {
        e.preventDefault();
        handleRedo();
      }
      // Ctrl+B - Bold
      else if (e.ctrlKey && e.key === 'b') {
        e.preventDefault();
        handleToolbarInsert('**', '**');
      }
      // Ctrl+I - Italic
      else if (e.ctrlKey && e.key === 'i') {
        e.preventDefault();
        handleToolbarInsert('_', '_');
      }
      // Ctrl+K - Link
      else if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        handleToolbarInsert('[', '](url)');
      }
      // Ctrl+S - Save
      else if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        setShowCommitDialog(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, handleUndo, handleRedo]);

  const handleToolbarInsert = useCallback((before: string, after?: string) => {
    if (!textareaRef.current) return;

    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    const beforeText = textarea.value.substring(0, start);
    const afterText = textarea.value.substring(end);

    const newText = beforeText + before + selectedText + (after || '') + afterText;
    const newCursorPos = start + before.length + selectedText.length + (after?.length || 0);

    // Add to history
    addToHistory(newText, newCursorPos);

    // Update content
    setEditContent(newText);

    // Focus and set cursor position after React updates
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  }, [addToHistory]);

  const handleContentChange = useCallback((newContent: string) => {
    if (!textareaRef.current) return;
    const cursorPos = textareaRef.current.selectionStart;

    if (!isUndoRedo) {
      addToHistory(newContent, cursorPos);
    }
    setEditContent(newContent);
  }, [addToHistory, isUndoRedo]);

  const handleSave = useCallback(async (message?: string) => {
    if (!hasChanges || isSaving) return;

    const finalMessage = message || `Update ${filePath.split('/').pop()}`;

    setIsSaving(true);
    try {
      const response = await fetch('/api/files/commit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: filePath,
          content: editContent,
          message: finalMessage,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save changes');
      }

      // Clear draft from localStorage on successful save
      const draftKey = `draft_${filePath}`;
      localStorage.removeItem(draftKey);
      localStorage.removeItem(`${draftKey}_timestamp`);

      // Reset change tracking
      setHasChanges(false);
      setShowCommitDialog(false);
      setCommitMessage('');
      alert('Changes saved successfully to GitHub!');
    } catch (error) {
      console.error('Save error:', error);
      alert('Failed to save changes. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [filePath, editContent, hasChanges, isSaving]);

  // Drag handler for resizing comments panel
  const handleDragStart = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStartY.current = e.clientY;
    dragStartHeight.current = commentsPanelHeight;
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleDragMove = (e: MouseEvent) => {
      const delta = dragStartY.current - e.clientY;
      const newHeight = Math.max(100, Math.min(600, dragStartHeight.current + delta));
      setCommentsPanelHeight(newHeight);
    };

    const handleDragEnd = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleDragMove);
    window.addEventListener('mouseup', handleDragEnd);

    return () => {
      window.removeEventListener('mousemove', handleDragMove);
      window.removeEventListener('mouseup', handleDragEnd);
    };
  }, [isDragging]);

  return (
    <div className="markdown-viewer flex flex-col h-full">
      {/* View Mode Toggle */}
      <div className="flex items-center justify-between mb-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-700">View Mode:</span>
          <button
            onClick={() => setViewMode('formatted')}
            className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
              viewMode === 'formatted'
                ? 'bg-nsq-yellow text-nsq-navy'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
            }`}
          >
            📄 Formatted
          </button>
          <button
            onClick={() => setViewMode('edit')}
            className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
              viewMode === 'edit'
                ? 'bg-nsq-yellow text-nsq-navy'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
            }`}
          >
            ✏️ Edit
          </button>
          <button
            onClick={() => setViewMode('raw')}
            className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
              viewMode === 'raw'
                ? 'bg-nsq-yellow text-nsq-navy'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
            }`}
          >
            💬 Raw (Comments)
          </button>
        </div>
        <div className="flex items-center gap-4">
          {viewMode === 'edit' && (
            <>
              {/* Undo/Redo buttons */}
              <div className="flex items-center gap-1">
                <button
                  onClick={handleUndo}
                  disabled={historyIndex === 0}
                  className={`px-2 py-1 text-xs font-medium rounded ${
                    historyIndex === 0
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-nsq-navy hover:bg-gray-200'
                  }`}
                  title="Undo (Ctrl+Z)"
                >
                  ↶ Undo
                </button>
                <button
                  onClick={handleRedo}
                  disabled={historyIndex === history.length - 1}
                  className={`px-2 py-1 text-xs font-medium rounded ${
                    historyIndex === history.length - 1
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-nsq-navy hover:bg-gray-200'
                  }`}
                  title="Redo (Ctrl+Y)"
                >
                  ↷ Redo
                </button>
              </div>

              {/* Validation toggle */}
              {validationIssues.length > 0 && (
                <button
                  onClick={() => setShowValidation(!showValidation)}
                  className="px-2 py-1 text-xs font-medium text-orange-600 hover:bg-orange-50 rounded"
                  title="Show validation issues"
                >
                  ⚠️ {validationIssues.length} issue{validationIssues.length > 1 ? 's' : ''}
                </button>
              )}
            </>
          )}
          <div className="text-xs text-gray-500">
            {comments.length} comment{comments.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Validation Issues Panel */}
      {showValidation && validationIssues.length > 0 && viewMode === 'edit' && (
        <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-orange-800">Validation Issues</h3>
            <button
              onClick={() => setShowValidation(false)}
              className="text-xs text-orange-600 hover:underline"
            >
              Hide
            </button>
          </div>
          <div className="space-y-1">
            {validationIssues.map((issue, idx) => (
              <div key={idx} className="text-xs text-orange-700">
                <span className="font-semibold">Line {issue.line}:</span> {issue.message}
                {issue.severity === 'error' && ' ❌'}
                {issue.severity === 'warning' && ' ⚠️'}
              </div>
            ))}
          </div>
        </div>
      )}

      {viewMode === 'formatted' ? (
        /* Formatted Markdown View with Hover Comment Buttons */
        <div className="flex-1 overflow-y-auto border border-gray-200 rounded-lg bg-white">
          <div className="p-8 ml-12">
            <FormattedMarkdownWithComments
              content={content}
              comments={comments}
              onAddComment={onAddComment}
              onShowComments={onShowComments}
            />
          </div>
        </div>
      ) : viewMode === 'raw' ? (
        /* Raw View with Line Numbers for Commenting */
        <div className="flex-1 overflow-y-auto border border-gray-200 rounded-lg bg-white">
          <div className="bg-gray-100 px-4 py-2 border-b border-gray-200">
            <p className="text-sm font-semibold text-gray-700">
              Click line numbers to add comments
            </p>
          </div>
          {lines.map((line) => (
            <div
              key={line.lineNumber}
              ref={(el) => (lineRefs.current[line.lineNumber] = el)}
              className={`flex items-start hover:bg-gray-50 transition-colors ${
                line.hasComment ? 'bg-yellow-50 border-l-4 border-nsq-yellow' : ''
              } ${
                highlightedLine === line.lineNumber ? 'bg-blue-100 border-l-4 border-blue-500' : ''
              }`}
            >
              {/* Line number */}
              <button
                onClick={() => onAddComment(line.lineNumber)}
                className="line-number px-3 py-1 bg-gray-50 border-r border-gray-200 hover:bg-nsq-yellow/10 hover:text-nsq-navy transition-colors min-w-[60px] text-right"
                title="Click to add comment"
              >
                {line.lineNumber}
              </button>

              {/* Line content */}
              <div className="flex-grow px-4 py-1 font-mono text-sm whitespace-pre-wrap break-all">
                {line.content || '\n'}
              </div>

              {/* Comment indicator */}
              {line.hasComment && (
                <button
                  onClick={() => onShowComments(line.lineNumber)}
                  className="comment-indicator m-2 flex-shrink-0 bg-nsq-yellow text-nsq-navy px-2 py-1 rounded text-xs font-semibold hover:bg-nsq-yellow-hover"
                  title={`${line.commentCount} comment${line.commentCount > 1 ? 's' : ''}`}
                >
                  💬 {line.commentCount}
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        /* Edit Mode with Split Pane */
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Sticky Toolbar */}
          <MarkdownToolbar
            onInsert={handleToolbarInsert}
            onSave={() => setShowCommitDialog(true)}
            isSaving={isSaving}
            hasChanges={hasChanges}
          />

          {/* Split Pane Editor */}
          <div className="flex-1 flex gap-4 overflow-hidden">
            {/* Editor Panel */}
            <div className="flex-1 flex flex-col border border-gray-200 rounded-lg overflow-hidden bg-white">
              <div className="bg-gray-100 px-4 py-2 border-b border-gray-200">
                <p className="text-sm font-semibold text-gray-700">Editor</p>
              </div>
              <textarea
                ref={textareaRef}
                value={editContent}
                onChange={(e) => handleContentChange(e.target.value)}
                className="flex-1 p-4 font-mono text-sm border-none focus:outline-none focus:ring-2 focus:ring-nsq-yellow resize-none"
                placeholder="Edit markdown here..."
                spellCheck={false}
              />
            </div>

            {/* Preview Panel */}
            <div className="flex-1 flex flex-col border border-gray-200 rounded-lg overflow-hidden bg-white">
              <div className="bg-gray-100 px-4 py-2 border-b border-gray-200">
                <p className="text-sm font-semibold text-gray-700">Live Preview</p>
              </div>
              <div className="flex-1 overflow-y-auto p-8 markdown-content">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{editContent}</ReactMarkdown>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Commit Message Dialog */}
      {showCommitDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-nsq-navy mb-4">Commit Changes</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Commit Message
              </label>
              <textarea
                value={commitMessage}
                onChange={(e) => setCommitMessage(e.target.value)}
                placeholder={`Update ${filePath.split('/').pop()}`}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-nsq-yellow focus:border-transparent resize-none"
                rows={3}
              />
              <p className="text-xs text-gray-500 mt-1">
                Describe what changes you made (optional)
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleSave(commitMessage)}
                disabled={isSaving}
                className="flex-1 px-4 py-2 bg-nsq-yellow hover:bg-nsq-yellow-hover text-nsq-navy font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? 'Committing...' : 'Commit to GitHub'}
              </button>
              <button
                onClick={() => {
                  setShowCommitDialog(false);
                  setCommitMessage('');
                }}
                disabled={isSaving}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resizable Comments Panel */}
      <div
        className="mt-4 border border-gray-300 rounded-lg overflow-hidden bg-white"
        style={{ height: `${commentsPanelHeight}px` }}
      >
        {/* Drag Handle */}
        <div
          onMouseDown={handleDragStart}
          className={`h-2 bg-gray-200 hover:bg-nsq-yellow cursor-ns-resize border-b border-gray-300 ${
            isDragging ? 'bg-nsq-yellow' : ''
          }`}
          title="Drag to resize"
        />

        {/* Comments Header */}
        <div className="bg-gray-100 px-4 py-2 border-b border-gray-200 flex items-center justify-between">
          <p className="text-sm font-semibold text-gray-700">
            All Comments ({comments.length})
          </p>
          <button
            onClick={() => setCommentsPanelHeight(commentsPanelHeight === 40 ? 200 : 40)}
            className="text-xs text-nsq-navy hover:underline"
          >
            {commentsPanelHeight === 40 ? 'Expand' : 'Collapse'}
          </button>
        </div>

        {/* Comments List */}
        <div className="overflow-y-auto h-full p-4 space-y-3">
          {comments.length === 0 ? (
            <p className="text-sm text-gray-500 italic">No comments yet. Switch to Raw view and click line numbers to add comments.</p>
          ) : (
            comments.map((comment) => (
              <div
                key={comment.id}
                className="p-3 bg-gray-50 border border-gray-200 rounded-lg hover:border-nsq-yellow transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-nsq-navy">{comment.author}</span>
                    <span className="text-xs text-gray-500">•</span>
                    <span className="text-xs text-gray-500">Line {comment.line}</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded ${
                        comment.type === 'issue'
                          ? 'bg-red-100 text-red-700'
                          : comment.type === 'question'
                          ? 'bg-blue-100 text-blue-700'
                          : comment.type === 'suggestion'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {comment.type}
                    </span>
                  </div>
                  <button
                    onClick={() => handleJumpToLine(comment.line)}
                    className="text-xs text-nsq-navy hover:underline font-semibold"
                  >
                    Jump to line →
                  </button>
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{comment.text}</p>
                {comment.references && comment.references.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {comment.references.map((ref, idx) => (
                      <a
                        key={idx}
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-xs text-nsq-navy hover:underline"
                      >
                        🔗 {ref.title}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
