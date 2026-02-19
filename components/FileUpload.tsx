import React, { ChangeEvent } from 'react';
import { Upload, X } from 'lucide-react';

interface FileUploadProps {
  label: string;
  file: File | null;
  onFileChange: (file: File | null) => void;
  accept?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ label, file, onFileChange, accept = "image/*" }) => {
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileChange(e.target.files[0]);
    }
  };

  const clearFile = () => {
    onFileChange(null);
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-slate-300 mb-2">{label}</label>
      {!file ? (
        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-700 border-dashed rounded-lg cursor-pointer bg-slate-800 hover:bg-slate-700 transition-colors">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <Upload className="w-8 h-8 text-slate-400 mb-2" />
            <p className="text-sm text-slate-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
          </div>
          <input type="file" className="hidden" accept={accept} onChange={handleFileChange} />
        </label>
      ) : (
        <div className="relative flex items-center p-4 bg-slate-800 border border-slate-700 rounded-lg">
          <div className="flex-1 truncate">
            <p className="text-sm font-medium text-white truncate">{file.name}</p>
            <p className="text-xs text-slate-400">{(file.size / 1024).toFixed(2)} KB</p>
          </div>
          <button
            onClick={clearFile}
            className="p-1 ml-2 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default FileUpload;