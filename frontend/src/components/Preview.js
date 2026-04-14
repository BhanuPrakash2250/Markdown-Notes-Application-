import React from 'react';
import ReactMarkdown from 'react-markdown';

function Preview({ content }) {
  return (
    <div>
      <h3>Preview</h3>
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
}

export default Preview;