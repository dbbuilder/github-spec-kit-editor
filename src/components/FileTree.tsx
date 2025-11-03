'use client';

import { useState } from 'react';
import { FileNode } from '@/types';

interface FileTreeProps {
  files: FileNode[];
  onFileSelect: (filePath: string) => void;
  selectedFile: string | null;
}

export default function FileTree({ files, onFileSelect, selectedFile }: FileTreeProps) {
  return (
    <div className="bg-white border-r border-gray-200 h-full overflow-y-auto">
      <div className="p-4 border-b border-gray-200 bg-nsq-navy text-white">
        <h2 className="text-lg font-bold">Specifications</h2>
        <p className="text-xs text-gray-300 mt-1">FlyWheel-Eval Project</p>
      </div>
      <div className="p-2">
        {files.map((file) => (
          <FileTreeNode
            key={file.path}
            node={file}
            onFileSelect={onFileSelect}
            selectedFile={selectedFile}
            level={0}
          />
        ))}
      </div>
    </div>
  );
}

interface FileTreeNodeProps {
  node: FileNode;
  onFileSelect: (filePath: string) => void;
  selectedFile: string | null;
  level: number;
}

function FileTreeNode({ node, onFileSelect, selectedFile, level }: FileTreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const isSelected = selectedFile === node.path;
  const isMarkdownFile = node.type === 'file' && node.name.endsWith('.md');

  if (node.type === 'directory') {
    return (
      <div className="mb-1">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 px-2 py-1.5 w-full text-left hover:bg-gray-100 rounded transition-colors"
          style={{ paddingLeft: `${level * 12 + 8}px` }}
        >
          <span className="text-gray-500">
            {isExpanded ? (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            )}
          </span>
          <svg className="w-4 h-4 text-nsq-yellow" fill="currentColor" viewBox="0 0 20 20">
            <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
          </svg>
          <span className="text-sm font-medium text-gray-700">{node.name}</span>
        </button>
        {isExpanded && node.children && (
          <div>
            {node.children.map((child) => (
              <FileTreeNode
                key={child.path}
                node={child}
                onFileSelect={onFileSelect}
                selectedFile={selectedFile}
                level={level + 1}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // File node
  return (
    <button
      onClick={() => isMarkdownFile && onFileSelect(node.path)}
      disabled={!isMarkdownFile}
      className={`flex items-center gap-2 px-2 py-1.5 w-full text-left rounded transition-colors ${
        isSelected
          ? 'bg-nsq-yellow/20 text-nsq-navy font-medium'
          : isMarkdownFile
          ? 'hover:bg-gray-100 text-gray-700'
          : 'text-gray-400 cursor-not-allowed'
      }`}
      style={{ paddingLeft: `${level * 12 + 32}px` }}
    >
      {isMarkdownFile ? (
        <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
        </svg>
      ) : (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
        </svg>
      )}
      <span className="text-sm truncate">{node.name}</span>
    </button>
  );
}
