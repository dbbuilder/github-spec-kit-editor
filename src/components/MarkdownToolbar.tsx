'use client';

interface MarkdownToolbarProps {
  onInsert: (before: string, after?: string) => void;
  onSave: () => void;
  isSaving: boolean;
  hasChanges: boolean;
}

export default function MarkdownToolbar({ onInsert, onSave, isSaving, hasChanges }: MarkdownToolbarProps) {
  const toolGroups = [
    {
      name: 'Text Formatting',
      tools: [
        { icon: '𝐁', label: 'Bold', before: '**', after: '**', title: 'Bold (Ctrl+B)', shortcut: 'Ctrl+B' },
        { icon: '𝐼', label: 'Italic', before: '_', after: '_', title: 'Italic (Ctrl+I)', shortcut: 'Ctrl+I' },
        { icon: 'S̶', label: 'Strikethrough', before: '~~', after: '~~', title: 'Strikethrough' },
        { icon: '`', label: 'Inline Code', before: '`', after: '`', title: 'Inline Code (Ctrl+`)' },
      ],
    },
    {
      name: 'Headings',
      tools: [
        { icon: 'H1', label: 'Heading 1', before: '# ', after: '', title: 'Heading 1' },
        { icon: 'H2', label: 'Heading 2', before: '## ', after: '', title: 'Heading 2' },
        { icon: 'H3', label: 'Heading 3', before: '### ', after: '', title: 'Heading 3' },
        { icon: 'H4', label: 'Heading 4', before: '#### ', after: '', title: 'Heading 4' },
      ],
    },
    {
      name: 'Lists',
      tools: [
        { icon: '•', label: 'Bullet List', before: '- ', after: '', title: 'Bullet List' },
        { icon: '1.', label: 'Numbered List', before: '1. ', after: '', title: 'Numbered List' },
        { icon: '☐', label: 'Task List', before: '- [ ] ', after: '', title: 'Task List' },
      ],
    },
    {
      name: 'Blocks',
      tools: [
        { icon: '```', label: 'Code Block', before: '```\n', after: '\n```', title: 'Code Block' },
        { icon: '>', label: 'Quote', before: '> ', after: '', title: 'Blockquote' },
        { icon: '---', label: 'Divider', before: '\n---\n', after: '', title: 'Horizontal Rule' },
      ],
    },
    {
      name: 'Insert',
      tools: [
        { icon: '🔗', label: 'Link', before: '[', after: '](url)', title: 'Insert Link (Ctrl+K)' },
        { icon: '🖼️', label: 'Image', before: '![alt](', after: ')', title: 'Insert Image' },
        { icon: '📊', label: 'Table', before: '\n| Column 1 | Column 2 |\n|----------|----------|\n| Cell 1   | Cell 2   |\n', after: '', title: 'Insert Table' },
      ],
    },
  ];

  return (
    <div className="sticky top-0 z-20 bg-white border-b border-gray-300 shadow-sm">
      <div className="flex items-center justify-between px-4 py-2">
        {/* Toolbar Groups */}
        <div className="flex items-center gap-4 overflow-x-auto">
          {toolGroups.map((group, groupIndex) => (
            <div key={groupIndex} className="flex items-center gap-1">
              {groupIndex > 0 && <div className="h-6 w-px bg-gray-300 mx-1" />}
              {group.tools.map((tool, toolIndex) => (
                <button
                  key={toolIndex}
                  onClick={() => onInsert(tool.before, tool.after)}
                  className="px-2 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-nsq-navy border border-transparent hover:border-gray-300 rounded transition-colors min-w-[32px] flex items-center justify-center"
                  title={tool.title}
                >
                  {tool.icon}
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* Save Button */}
        <div className="flex items-center gap-2 ml-4 flex-shrink-0">
          {hasChanges && (
            <span className="text-xs text-orange-600 font-medium">Unsaved changes</span>
          )}
          <button
            onClick={onSave}
            disabled={isSaving || !hasChanges}
            className={`px-4 py-2 text-sm font-semibold rounded transition-colors ${
              isSaving || !hasChanges
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-nsq-yellow hover:bg-nsq-yellow-hover text-nsq-navy'
            }`}
          >
            {isSaving ? 'Saving...' : hasChanges ? '💾 Save to GitHub' : '✓ Saved'}
          </button>
        </div>
      </div>

      {/* Keyboard Shortcuts Hint */}
      <div className="px-4 py-1 bg-gray-50 text-xs text-gray-600 border-t border-gray-200">
        <span className="font-medium">Shortcuts:</span> Ctrl+B (Bold) • Ctrl+I (Italic) • Ctrl+K (Link) • Ctrl+S (Save)
      </div>
    </div>
  );
}
