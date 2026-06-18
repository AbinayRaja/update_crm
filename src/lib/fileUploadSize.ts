export const isValidFileSize = (size: any) => {
  const sizeInMB = (size / (1024 * 1024)).toFixed(2);
  return Number(sizeInMB) <= 10.0;
};
