import express from "express";
import dotenv from "dotenv";
import multer from "multer";
import mongoose from "mongoose";
import File from "./models/File.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

//
// 🔌 MongoDB Connection
//
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected ✅"))
  .catch(err => console.log("DB Error:", err));

//
// 📂 Multer Storage Config
//
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

//
// 📤 Upload Route + Save to DB
//
app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).send("No file uploaded");
    }

    // Save file info in MongoDB
    const newFile = new File({
      originalName: req.file.originalname,
      path: req.file.path,
      size: req.file.size + " bytes"
    });

    await newFile.save();

    res.status(200).json({
      message: "File uploaded & saved to DB ✅",
      file: newFile
    });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

//
// 📋 GET All Files
//
app.get("/files", async (req, res) => {
  try {
    const files = await File.find().sort({
      uploadDate: -1
    });

    res.json(files);

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

//
// 🏠 Home Route
//
app.get("/", (req, res) => {
  res.send("Upload Server + Database Running 🚀");
});

//
// 🚀 Start Server
//
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
