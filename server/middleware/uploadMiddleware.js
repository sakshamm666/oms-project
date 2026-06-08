const multer = require('multer');
const { storage } = require('../config/cloudinary');

/**
 * FILE FILTER
 * Limits uploads to specific image types
 */
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG and WebP are allowed.'), false);
  }
};

/**
 * MULTER INSTANCE
 * With 2MB limit and type filtering (Cloudinary version)
 */
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB Limit
  },
  fileFilter: fileFilter,
});

module.exports = upload;

