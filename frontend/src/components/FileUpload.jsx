/**
 * File Upload Component - Frontend T051
 * Reusable component for file attachment (optional)
 */

import React from 'react';

export const FileUpload = ({ 
  file, 
  onFileChange, 
  error, 
  accept = '.pdf,.doc,.docx,.xls,.xlsx,.txt,.jpg,.jpeg,.png',
  maxSizeMB = 10,
  label = 'Attachment (Optional) 📎',
  helpText = 'PDF, Word, Excel, TXT, JPG, PNG (max 10MB)'
}) => {
  return (
    <div>
      <label htmlFor="file" className="block text-sm font-semibold text-gray-700 mb-2">
        {label}
      </label>
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-400 transition">
        <input
          type="file"
          id="file"
          name="file"
          onChange={onFileChange}
          className="hidden"
          accept={accept}
        />
        <label htmlFor="file" className="cursor-pointer">
          <p className="text-gray-600 font-medium">
            🔗 Click to upload or drag and drop
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {helpText}
          </p>
          {file && (
            <p className="text-sm text-green-600 mt-2 font-medium">
              ✓ {file.name}
            </p>
          )}
        </label>
      </div>
      {error && <p className="text-sm text-red-500 mt-2">{error}</p>}
    </div>
  );
};

export default FileUpload;
