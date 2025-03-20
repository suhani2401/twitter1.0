const express = require('express');
const { Router } = require('express');
const controller = require('../controllers/controller.js');
const upload = require('../models/multer.js');
// const authMiddleware = require('../middleware/authmiddleware.js');
const joiMiddleware = require('../middleware/joivalidation.js');

const router = Router();

//register
router.get('/', controller.signup_get);
router.post('/', upload.single('profile'), joiMiddleware.registerSchema, controller.signup_post);

//email message
router.get('/email', controller.email_get);

//password reset
router.get('/password', controller.password_get);
router.post('/password', upload.none(), joiMiddleware.passwordSchema, controller.password_post);

//login
router.get('/login', controller.login_get);
router.post('/login', upload.none(), joiMiddleware.loginSchema, controller.login_post);

//Dashboard or Home
router.get('/feed', controller.feed_get);
router.post('/feed', upload.none(), joiMiddleware.twitSchema, controller.feed_post);
router.get('/feed-display', controller.display_get);

//suggestion list
router.get('/suggestion', controller.list_get);

//profile 
router.get('/profile', controller.profile_get);
router.get('/profile_detail', controller.profileDetail_get);

//follow
router.get('/follow/:id', controller.follow_get);

//unfollow
router.get('/unfollow/:id', controller.unfollow_get);

//follower List
router.get('/follower_list', controller.followerList_get);

//likes
router.get('/likes/:id', controller.like_get);
router.get('/likes-count/:id', controller.likecount_get);

//unlike
router.get('/unlike/:id', controller.unlike_get);

//liked twits
router.get('/liked-twits', controller.likedtwits_get);

//retwit
router.get('/retwit/:id', controller.retwit_get);
    
//update profile
router.post('/update-profile', upload.single('profile'), controller.updateprofile_post);

module.exports = router;