'use client';

import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@spark/registry/code-block';

const source = 'roughness = 0.42\nmetallic = 0.86';

export default function CodeBlockExample() {
  return (
    <CodeBlock size="sm" className="max-w-sm">
      <CodeBlockHeader>
        <CodeBlockTitle>material.ini</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={source} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers>{source}</CodeBlockContent>
    </CodeBlock>
  );
}
