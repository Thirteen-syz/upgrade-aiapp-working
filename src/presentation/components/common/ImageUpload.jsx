import { useState, useRef } from 'react';
import styles from './ImageUpload.module.css';

export function ImageUpload({
  label,
  error,
  value,
  onChange,
  maxSize = 5 * 1024 * 1024,
  fullWidth = true,
  className = ''
}) {
  const [preview, setPreview] = useState(value || null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;

    if (file.size > maxSize) {
      alert('图片大小不能超过5MB');
      return;
    }

    if (!file.type.startsWith('image/')) {
      alert('请上传图片文件');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target.result);
      onChange && onChange(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleChange = (e) => {
    const file = e.target.files[0];
    handleFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleRemove = () => {
    setPreview(null);
    onChange && onChange(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className={[styles.uploadWrapper, fullWidth ? styles.fullWidth : '', className].filter(Boolean).join(' ')}>
      {label && <label className={styles.label}>{label}</label>}

      {preview ? (
        <div className={styles.preview}>
          <img src={preview} alt="Preview" className={styles.previewImage} />
          <button type="button" className={styles.removeBtn} onClick={handleRemove}>
            ✕
          </button>
        </div>
      ) : (
        <div
          className={[styles.dropzone, dragOver ? styles.dragOver : ''].filter(Boolean).join(' ')}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleChange}
            className={styles.hiddenInput}
          />
          <span className={styles.uploadIcon}>📷</span>
          <span className={styles.uploadText}>点击或拖拽上传图片</span>
          <span className={styles.uploadHint}>支持 JPG、PNG 格式，最大 5MB</span>
        </div>
      )}

      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}
