'use client';

import { useState } from 'react';
import { Comment, Reference, Reply } from '@/types';

interface CommentPanelProps {
  comments: Comment[];
  selectedLine: number | null;
  onClose: () => void;
  onAddComment: (comment: Omit<Comment, 'id' | 'timestamp'>) => void;
  onAddReply: (commentId: string, reply: Omit<Reply, 'timestamp'>) => void;
  onResolve: (commentId: string) => void;
  onExportComments: () => void;
}

export default function CommentPanel({
  comments,
  selectedLine,
  onClose,
  onAddComment,
  onAddReply,
  onResolve,
  onExportComments,
}: CommentPanelProps) {
  const [newCommentText, setNewCommentText] = useState('');
  const [newCommentType, setNewCommentType] = useState<Comment['type']>('comment');
  const [newCommentAuthor, setNewCommentAuthor] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [referenceTitle, setReferenceTitle] = useState('');
  const [references, setReferences] = useState<Reference[]>([]);
  const [replyText, setReplyText] = useState<{ [key: string]: string }>({});

  const filteredComments = selectedLine
    ? comments.filter((c) => c.line === selectedLine)
    : comments;

  const handleAddComment = () => {
    if (!newCommentText.trim() || !newCommentAuthor.trim() || !selectedLine) return;

    onAddComment({
      line: selectedLine,
      author: newCommentAuthor,
      text: newCommentText,
      resolved: false,
      type: newCommentType,
      references: references.length > 0 ? references : undefined,
      replies: [],
    });

    // Reset form
    setNewCommentText('');
    setReferences([]);
    setReferenceUrl('');
    setReferenceTitle('');
  };

  const handleAddReference = () => {
    if (!referenceUrl.trim() || !referenceTitle.trim()) return;

    setReferences([...references, { url: referenceUrl, title: referenceTitle }]);
    setReferenceUrl('');
    setReferenceTitle('');
  };

  const handleAddReply = (commentId: string) => {
    const text = replyText[commentId];
    if (!text?.trim() || !newCommentAuthor.trim()) return;

    onAddReply(commentId, {
      author: newCommentAuthor,
      text,
    });

    setReplyText({ ...replyText, [commentId]: '' });
  };

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-white border-l border-gray-200 shadow-2xl overflow-y-auto z-50">
      {/* Header */}
      <div className="bg-nsq-navy text-white p-4 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-bold">Comments</h2>
          <button
            onClick={onClose}
            className="text-white hover:text-nsq-yellow transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        {selectedLine && (
          <p className="text-sm text-gray-300">Line {selectedLine}</p>
        )}
      </div>

      {/* Export Button */}
      <div className="p-4 border-b border-gray-200">
        <button
          onClick={onExportComments}
          className="w-full bg-nsq-yellow hover:bg-nsq-yellow-hover text-nsq-navy font-semibold py-2 px-4 rounded transition-colors"
        >
          Export Comments JSON
        </button>
      </div>

      {/* New Comment Form */}
      {selectedLine && (
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <h3 className="font-semibold text-nsq-navy mb-3">Add Comment</h3>

          {/* Author Input */}
          <input
            type="text"
            placeholder="Your name"
            value={newCommentAuthor}
            onChange={(e) => setNewCommentAuthor(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded mb-2 text-sm"
          />

          {/* Comment Type */}
          <select
            value={newCommentType}
            onChange={(e) => setNewCommentType(e.target.value as Comment['type'])}
            className="w-full px-3 py-2 border border-gray-300 rounded mb-2 text-sm"
          >
            <option value="comment">Comment</option>
            <option value="question">Question</option>
            <option value="suggestion">Suggestion</option>
            <option value="issue">Issue</option>
          </select>

          {/* Comment Text */}
          <textarea
            placeholder="Add your comment..."
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded mb-2 text-sm h-24"
          />

          {/* References */}
          <div className="mb-3">
            <p className="text-xs font-semibold text-gray-700 mb-2">External References</p>
            {references.map((ref, index) => (
              <div key={index} className="text-xs bg-white p-2 rounded mb-1 border border-gray-200">
                <a href={ref.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                  {ref.title}
                </a>
                <button
                  onClick={() => setReferences(references.filter((_, i) => i !== index))}
                  className="ml-2 text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            ))}
            <div className="flex gap-2 mt-2">
              <input
                type="url"
                placeholder="URL"
                value={referenceUrl}
                onChange={(e) => setReferenceUrl(e.target.value)}
                className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs"
              />
              <input
                type="text"
                placeholder="Title"
                value={referenceTitle}
                onChange={(e) => setReferenceTitle(e.target.value)}
                className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs"
              />
              <button
                onClick={handleAddReference}
                className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-xs"
              >
                +
              </button>
            </div>
          </div>

          <button
            onClick={handleAddComment}
            className="w-full bg-nsq-navy hover:bg-nsq-dark-navy text-white font-semibold py-2 px-4 rounded transition-colors"
          >
            Add Comment
          </button>
        </div>
      )}

      {/* Comments List */}
      <div className="p-4">
        {filteredComments.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">
            {selectedLine ? 'No comments on this line' : 'No comments yet'}
          </p>
        ) : (
          filteredComments.map((comment) => (
            <div key={comment.id} className="mb-4 pb-4 border-b border-gray-200 last:border-b-0">
              {/* Comment Header */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-nsq-navy">{comment.author}</span>
                  {comment.type && (
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      comment.type === 'issue' ? 'bg-red-100 text-red-700' :
                      comment.type === 'question' ? 'bg-blue-100 text-blue-700' :
                      comment.type === 'suggestion' ? 'bg-green-100 text-green-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {comment.type}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {!comment.resolved && (
                    <button
                      onClick={() => onResolve(comment.id)}
                      className="text-xs text-green-600 hover:text-green-700"
                    >
                      Resolve
                    </button>
                  )}
                  <span className="text-xs text-gray-500">Line {comment.line}</span>
                </div>
              </div>

              {/* Comment Text */}
              <p className="text-sm text-gray-700 mb-2">{comment.text}</p>

              {/* References */}
              {comment.references && comment.references.length > 0 && (
                <div className="mb-2">
                  {comment.references.map((ref, index) => (
                    <a
                      key={index}
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-xs text-blue-600 hover:underline mb-1"
                    >
                      📎 {ref.title}
                    </a>
                  ))}
                </div>
              )}

              {/* Resolved Badge */}
              {comment.resolved && (
                <span className="inline-block text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded mb-2">
                  ✓ Resolved
                </span>
              )}

              {/* Replies */}
              {comment.replies && comment.replies.length > 0 && (
                <div className="ml-4 mt-2 space-y-2">
                  {comment.replies.map((reply, index) => (
                    <div key={index} className="bg-gray-50 p-2 rounded">
                      <p className="text-xs font-semibold text-nsq-navy">{reply.author}</p>
                      <p className="text-xs text-gray-700">{reply.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Reply Form */}
              <div className="ml-4 mt-2 flex gap-2">
                <input
                  type="text"
                  placeholder="Add reply..."
                  value={replyText[comment.id] || ''}
                  onChange={(e) => setReplyText({ ...replyText, [comment.id]: e.target.value })}
                  className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs"
                />
                <button
                  onClick={() => handleAddReply(comment.id)}
                  className="px-3 py-1 bg-nsq-yellow hover:bg-nsq-yellow-hover text-nsq-navy text-xs rounded"
                >
                  Reply
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
