const ENCRYPTION_KEY = 'presales-analyzer-key-v1';

export const encryptData = (data) => {
  try {
    const jsonStr = JSON.stringify(data);
    const encoded = btoa(unescape(encodeURIComponent(jsonStr)));
    return encoded;
  } catch (error) {
    console.error('Encryption error:', error);
    return null;
  }
};

export const decryptData = (encryptedData) => {
  try {
    const jsonStr = decodeURIComponent(escape(atob(encryptedData)));
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('Decryption error:', error);
    return null;
  }
};

export const hashData = (data) => {
  const str = typeof data === 'string' ? data : JSON.stringify(data);
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16);
};