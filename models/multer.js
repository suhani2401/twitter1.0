const { time } = require('console');
const { date } = require('joi');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, './public/images/')
    },
    filename: function (req, file, cb) {
      // const filename = req.body.username + Date.now() + path.extname(file.originalname);
      const name = req.body.username + path.extname(file.originalname);
      const name_ = req.body.hide + path.extname(file.originalname);

      const filename = (req.body.username == '') ? name_ : name;

      cb(null, filename)
    }
  });

const upload = multer({
  storage: storage,
  limits: { fieldSize: 1000000 },
  fileFilter: function (req, file, cb) {
    const filetypes = /jpeg|jpg|png|gif/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    // Check mime
    const mimetype = filetypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      return cb(null, false);
    }
  }
});

const storage1 = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './public/twits/')
  },
  filename: function (req, file, cb) {
    const filename = file.originalname.split('.')[0] + '_' + Date.now() + path.extname(file.originalname);
    cb(null, filename)
  }
});

const upload1 = multer({ 
  storage: storage1,
  limits: {fieldSize: 1000000},
  fileFilter: function(req, file, cb){
    const filetypes = /jpeg|jpg|png|gif/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    // Check mime
    const mimetype = filetypes.test(file.mimetype);

    if(mimetype && extname){
      return cb(null, true);
    } else {
      return cb(null, false);
    }
  }
 });

module.exports = {upload, upload1};