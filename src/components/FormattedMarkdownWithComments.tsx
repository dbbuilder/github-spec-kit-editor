'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Comment } from '@/types';

interface FormattedMarkdownWithCommentsProps {
  content: string;
  comments: Comment[];
  onAddComment: (line: number) => void;
  onShowComments: (line: number) => void;
}

export default function FormattedMarkdownWithComments({
  content,
  comments,
  onAddComment,
  onShowComments,
}: FormattedMarkdownWithCommentsProps) {
  const [hoveredSection, setHoveredSection] = useState<number | null>(null);

  // Split content into sections by lines and track which lines have comments
  const contentLines = content.split('\n');
  const sections: { startLine: number; endLine: number; content: string; hasComments: boolean }[] = [];

  let currentSection = '';
  let startLine = 1;

  contentLines.forEach((line, index) => {
    const lineNumber = index + 1;

    // Check if this is a heading or empty line (section boundary)
    const isHeading = line.trim().startsWith('#');
    const isEmpty = line.trim() === '';

    if ((isHeading || isEmpty) && currentSection.trim()) {
      // End current section
      const hasComments = comments.some(
        (c) => c.line >= startLine && c.line <= index
      );
      sections.push({
        startLine,
        endLine: index,
        content: currentSection,
        hasComments,
      });
      currentSection = '';
      startLine = lineNumber;
    }

    currentSection += line + '\n';
  });

  // Add final section
  if (currentSection.trim()) {
    const hasComments = comments.some(
      (c) => c.line >= startLine && c.line <= contentLines.length
    );
    sections.push({
      startLine,
      endLine: contentLines.length,
      content: currentSection,
      hasComments,
    });
  }

  return (
    <div className="formatted-markdown-with-comments">
      {sections.map((section, index) => {
        const sectionComments = comments.filter(
          (c) => c.line >= section.startLine && c.line <= section.endLine
        );

        return (
          <div
            key={index}
            className={`relative group mb-4 ${
              section.hasComments ? 'border-l-4 border-nsq-yellow bg-yellow-50' : ''
            }`}
            onMouseEnter={() => setHoveredSection(index)}
            onMouseLeave={() => setHoveredSection(null)}
          >
            {/* Hover toolbar */}
            {hoveredSection === index && (
              <div className="absolute -left-12 top-0 flex flex-col gap-1">
                <button
                  onClick={() => onAddComment(section.startLine)}
                  className="p-2 bg-nsq-yellow hover:bg-nsq-yellow-hover text-nsq-navy rounded-l shadow-lg transition-all"
                  title="Add comment to this section"
                >
                  💬
                </button>
                {section.hasComments && (
                  <button
                    onClick={() => onShowComments(section.startLine)}
                    className="p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-l shadow-lg transition-all"
                    title={`View ${sectionComments.length} comment(s)`}
                  >
                    {sectionComments.length}
                  </button>
                )}
              </div>
            )}

            {/* Markdown content */}
            <div className="markdown-content px-4 py-2">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {section.content}
              </ReactMarkdown>
            </div>

            {/* Inline comment indicators */}
            {section.hasComments && (
              <div className="px-4 pb-2">
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="font-semibold">{sectionComments.length} comment(s):</span>
                  {sectionComments.map((comment) => (
                    <button
                      key={comment.id}
                      onClick={() => onShowComments(comment.line)}
                      className={`px-2 py-1 rounded ${
                        comment.type === 'issue'
                          ? 'bg-red-100 text-red-700'
                          : comment.type === 'question'
                          ? 'bg-blue-100 text-blue-700'
                          : comment.type === 'suggestion'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {comment.author}: {comment.type}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
