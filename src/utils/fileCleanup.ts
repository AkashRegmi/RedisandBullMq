import fs from 'fs';
import path from 'path';
export type fileDetails = {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination: string;
  filename: string;
  path: string;
  buffer: Buffer;
};
type MulterFile = Express.Multer.File;
export const currentDir: string = __dirname;

const isMulterFile = (file: any): file is Express.Multer.File => {
  return (
    file &&
    typeof file === 'object' &&
    typeof file.path === 'string' &&
    typeof file.fieldname === 'string'
  );
};


export const deleteUploadedFiles = (
  files?:  MulterFile | MulterFile[] | Record<string, MulterFile[]>,
) => {
  if (!files) return;

  const fileList: MulterFile[] = [];
 
 // string path
  if (typeof files === 'string') {
    fileList.push(files);
  }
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

export const deleteFilesByPath = (paths?: string | string[]) => {
  if (!paths) return;

  const filePaths = Array.isArray(paths) ? paths : [paths];
  console.log(filePaths)

  filePaths.forEach((path) => {
    if (fs.existsSync(path)) {
      fs.unlink(path, (err) => {
        if (err) {
          console.error('Failed to delete file:', path, err.message);
        }
      });
    }
  });
};

export const deleteRequestFile = async (
  file: fileDetails | string,
  folder: string,
  uploadedFolder: string,
): Promise<void> => {
  if (!file) {
    return;
  }

  let fileName: string;

  if (typeof file === "object" && "filename" in file) {
    fileName = file.filename;
  } else if (typeof file === "string") {
    fileName = file;
  } else {
    throw new Error("Invalid file type!");
  }

  const filePath = path.resolve(
    currentDir,
    `../../${folder}/${uploadedFolder}/${fileName}`,
  );

  if (fs.existsSync(filePath)) {
    fs.unlink(filePath, (err) => {
      if (err) {
        throw err;
      }
    });
  }
  return;
};