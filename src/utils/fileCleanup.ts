import fs from 'fs';
import path from 'path';

type MulterFile = Express.Multer.File;


const isMulterFile = (file: any): file is Express.Multer.File => {
  return (
    file &&
    typeof file === 'object' &&
    typeof file.path === 'string' &&
    typeof file.fieldname === 'string'
  );
};


export const deleteUploadedFiles = (
  files?: MulterFile | MulterFile[] | Record<string, MulterFile[]>,
) => {
  if (!files) return;

  const fileList: MulterFile[] = [];

  // single file
  if (isMulterFile(files)) {
    fileList.push(files);
  }

  // multiple files
  else if (Array.isArray(files)) {
    fileList.push(...files);
  }

  // fields upload
  else {
    Object.values(files).forEach((arr) => {
      if (Array.isArray(arr)) {
        fileList.push(...arr);
      }
    });
  }

  fileList.forEach((file) => {
    if (file.path && fs.existsSync(file.path)) {
      fs.unlink(file.path, (err) => {
        if (err) {
          console.error('Failed to delete file:', file.path, err.message);
        }
      });
    }
  });
};
