const multer = require("multer");
const { GridFsStorage } = require("multer-gridfs-storage");
const mongoose = require("mongoose");

// Create storage engine
const storage = new GridFsStorage({
  db: mongoose.connection,
  file: (req, file) => {
    return new Promise((resolve, reject) => {
      const filename = `medical-record-${req.user.id}-${Date.now()}.pdf`;
      const fileInfo = {
        filename: filename,
        bucketName: "medicalRecords",
        metadata: {
          userId: req.user.id,
          type: "medicalRecord",
        },
      };
      console.log("Creating file info:", fileInfo);
      resolve(fileInfo);
    });
  },
});

const upload = multer({ storage });

module.exports = upload;
