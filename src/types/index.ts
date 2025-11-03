export interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  children?: FileNode[];
}

export interface Comment {
  id: string;
  line: number;
  author: string;
  timestamp: string;
  text: string;
  resolved: boolean;
  type?: 'comment' | 'question' | 'suggestion' | 'issue';
  severity?: 'low' | 'medium' | 'high';
  references?: Reference[];
  replies?: Reply[];
}

export interface Reference {
  url: string;
  title: string;
  description?: string;
}

export interface Reply {
  author: string;
  timestamp: string;
  text: string;
}

export interface CommentsFile {
  version: string;
  specFile: string;
  lastUpdated: string;
  comments: Comment[];
}

export interface MarkdownLine {
  lineNumber: number;
  content: string;
  hasComment: boolean;
  commentCount: number;
}
