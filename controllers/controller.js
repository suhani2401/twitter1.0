const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const con = require('../models/register.js');

//jwt token generation
function generateJwt(r_no ,username, email, mobile_no, profile) {
    const token = jwt.sign({ 
        r_no,
        username, 
        email,
        mobile_no,
        profile }, process.env.JWT_SECRET_KEY, {expiresIn: '1hr'});
    return token;
}

//register
module.exports.signup_get = (req, res) => {
    res.render('index');
}
module.exports.signup_post = async (req, res) => {
    try {
        const data = req.body;
        const file = req.file;
        const token = generateJwt(0, data.username, data.email, data.mobile_no, file.path);
        res.json({token});
    } catch (error) {
        console.log(error);
    }
};

//email message
module.exports.email_get = (req,res) => {
    res.render('email');
}

//password reset
module.exports.password_get = (req,res) => {
    res.render('reset_password');
}
module.exports.password_post = async (req,res) => {
    try {       
        const data = req.body;
        // console.log(data);

        if(data.password === data.c_password){
            //jwt token varification
            const password = bcrypt.hashSync(data.password, 10);
            const time_zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
            jwt.verify(data.token, process.env.JWT_SECRET_KEY, async (err, decoded) => {
                if(err){
                    // console.log(err);
                    console.log('Token is Invalid');
                }else{
                    console.log('Decoded Token: ',decoded);
                    await new Promise((resolve, reject) => {
                        const sql = 'INSERT INTO register (username, email, mobile_no, password, profile, time_zone) VALUES (?,?,?,?,?,?)';
                        const value = [decoded.username, decoded.email, decoded.mobile_no, password, decoded.profile, time_zone];
                        con.query(sql, value, (err) => {
                            if(err) reject(err);
                            res.json({message: 'login'});
                        });
                    });
                }
            });
        }
        else{
            res.json({message: 'Password and Confirm Password must be same'});
        }
    } catch (error) {
        console.log(error);
    }
}

//login
module.exports.login_get = (req, res) => {
    res.render('login', {message: null});
}
module.exports.login_post = async (req, res) => {
    try {
        console.log('login body:', req.body);
        const data = req.body;
    
        await new Promise((resolve, reject) => {
            const sql = `SELECT * FROM register WHERE email = '${data.email}'`;
            con.query(sql, (err, result) => {
                if(err) reject(err);
                else {
                    if (result.length == 0) {
                        const msg = 'Email is Incorrect'
                        console.log(msg);
                        res.json({ message: msg });
                    }else{ 
                        // console.log(result);
                        bcrypt.compare(data.password, result[0].password, function(err, result_) {
                            if(err) throw err;
                            else{
                                if(result_){
                                    console.log('Password Matched');
                                    const token = generateJwt(result[0].r_no ,result[0].username, result[0].email, result[0].mobile_no, result[0].profile);
                                    console.log(token);
                          
                                    res.json({token});
                                } else {
                                    const msg = 'Password is Incorrect';
                                    console.log(msg); 
                                    res.json({ message: msg }) ;
                                }
                            }
                        });
                    }
                }
            });
        });
    } catch (error) {
        console.log(error);
    }
}

//dashboard or home
module.exports.feed_get = (req, res) => {
    res.render('feed');
}
module.exports.feed_post = async(req, res) => {
    try {
        const data = req.body;
        const token = req.headers.auth;
        const twit_img = (req.file) ? req.file.path : null;
        
        await new Promise((resolve, reject) => {
            jwt.verify(token, process.env.JWT_SECRET_KEY, async (err, decoded) => {
                if(err){
                    console.log('Token is Invalid');
                }else{
                    // console.log('Decoded Token: ',decoded);
                    con.query(`SELECT * FROM register WHERE email = '${decoded.email}'`, (err, result) => {
                        if (err) reject(err);
                        const sql = 'INSERT INTO twits (user_id, user_email, user_profile, content, twit_img) VALUES (?,?,?,?,?)';
                        const value = [result[0].r_no, result[0].email, result[0].profile, data.content, twit_img];
                        con.query(sql, value, (err) => {
                            if (err) reject(err);
                            res.redirect('/feed');
                        });
                    });
                }
            });
        });
    } catch (error) {
        console.log(error);
    }
}
module.exports.display_get = async (req, res) => {
    try {
        const token = req.headers.auth;
        await new Promise((resolve, reject) => {
            jwt.verify(token, process.env.JWT_SECRET_KEY, (err, decoded) => {
                if(err){
                    console.log(err.message);
                    console.log('Token is Invalid');
                    res.json({expire: err.message});
                }else{
                    // console.log('Decoded Token: ',decoded);
                    const sql = `SELECT * FROM twits WHERE user_id = ${decoded.r_no} OR user_id IN (SELECT following_id FROM follow WHERE user_email = '${decoded.email}') ORDER BY created_at DESC`;
                    con.query(sql, (err, result) => {
                        if (err) reject(err);
                        res.json({twits: result});
                    });
                }
            });
        });
    } catch (error) {
        console.log('err',error.message);
    }
}

//suggestion list
module.exports.list_get = async (req, res) => {
    try {
        await new Promise((resolve, reject) => {

            jwt.verify(req.headers.auth, process.env.JWT_SECRET_KEY, async (err, decoded) => {
                if(err){
                    console.log('Token is Invalid from list_get');

                }else{
                    // console.log('Decoded Token: ',decoded);
                    const sql = `SELECT r_no, username, profile FROM register WHERE NOT email = '${decoded.email}' AND r_no NOT IN (SELECT following_id FROM follow WHERE user_email = '${decoded.email}')`;
                    con.query(sql, (err, result) => {
                        if(err) reject(err);
                        else {
                            // console.log(result);
                            const sql = `SELECT username, r_no FROM register WHERE r_no IN (SELECT following_id FROM follow WHERE user_email = '${decoded.email}') `
                            con.query(sql, (err, following) => {
                                if(err) reject(err);
                                // console.log(result_)
                                const sql = `SELECT username, r_no FROM register WHERE r_no IN (SELECT user_id FROM follow WHERE following_id = '${decoded.r_no}') `
                                con.query(sql, (err, followers) => {
                                    if(err) reject(err);
                                    // console.log(followers)
                                    const sql = `SELECT email, username, profile FROM register WHERE email = '${decoded.email}'`;
                                    con.query(sql, (err, user) => {
                                        if(err) reject(err);
                                        // console.log(user)
                                        res.json({suggestion: result, following: following, followers: followers, user: user});
                                    })
                                });
                            });
                        }
                    });
                }
            });
        });   
    } catch (error) {
        console.log(error);
    }
}

//Profile list
module.exports.profile_get = async (req, res) => {
    res.render('profile');
}
module.exports.profileDetail_get = async (req, res) => {
    try {
        const token = req.headers.auth;
        const profile =  await new Promise((resolve, reject) => {
            jwt.verify(token, process.env.JWT_SECRET_KEY, async (err, decoded) => {
                if(err){
                    console.log('Token is Invalid from profile');
                }else{
                    // console.log('Decoded Token: ',decoded);
                    const sql = `SELECT * FROM register WHERE email = '${decoded.email}'`;
                    con.query(sql, (err, result) => {
                        if (err) reject(err);
                        else resolve(result);
                        con.query(`SELECT COUNT(user_email) as following FROM follow WHERE user_email = '${decoded.email}'`, (err, following) => {
                            if(err) reject(err);
                            con.query(`SELECT COUNT(following_id) as followers FROM follow WHERE following_id = ${decoded.r_no}`, (err, followers) => {
                                if(err) reject(err);
                                res.json({profile: profile, following: following, followers: followers});
                            })
                        });
                    });
                }
            });
        });   
    } catch (error) {
        console.log(error);
    }
}

//follow
module.exports.follow_get = async (req, res) => {  
    try {
        const id = req.params.id;
        const token = req.headers.auth;
        await new Promise((resolve, reject) => {
            jwt.verify(token, process.env.JWT_SECRET_KEY, async (err, decoded) => {
                if(err){
                    console.log('Token is Invalid');
                }else{
                    // console.log('Decoded Token: ',decoded);
                    const sql = 'INSERT INTO follow (user_email, user_id, following_id) VALUES (?,?,?)'
                    const value = [decoded.email, decoded.r_no, id];
                    con.query(sql, value, (err) => {
                        if (err) reject(err);
                        res.redirect('/feed');
                    });
                }
            });
        });
    } catch (error) {
        console.log(error);
    }
}

//unfollow
module.exports.unfollow_get = async (req, res) => {
    try {
        const id = req.params.id;
        await new Promise((resolve, reject) => {
            const sql = `DELETE FROM follow WHERE following_id = ${id}`
            con.query(sql, (err) => {
                if (err) reject(err);
                res.redirect('/feed');
            });
        });
    } catch (error) {
        console.log(error);
    }
}

//follower list
module.exports.followerList_get = async (req, res) => {
    try {
        const token = req.headers.auth;
        await new Promise((resolve, reject) => {
            jwt.verify(token, process.env.JWT_SECRET_KEY, async (err, decoded) => {
                if(err){
                    console.log('Token is Invalid');
                }else{
                    // console.log('Decoded Token: ',decoded);
                    const sql = `SELECT r_no, username FROM register WHERE NOT email = '${decoded.email}' AND r_no IN (SELECT following_id FROM follow WHERE user_email = '${decoded.email}')`;
                    con.query(sql, (err, result) => {
                        if (err) reject(err);
                    });
                }
            });
        });
        console.log(result);
        res.json(result);
    } catch (error) {
        console.log(error);
    }
}

//likes
module.exports.like_get = async (req, res) => {
    try {
        const twit_id = req.params.id;
        const token = req.headers.auth;
        await new Promise((resolve, reject) => {
            jwt.verify(token, process.env.JWT_SECRET_KEY, (err, decoded) => {
                if(err){
                    console.log('Token is Invalid');
                }else{
                    // console.log('Decoded Token: ',decoded);
                    const sql = 'INSERT INTO likes (user_email, twit_id) VALUES (?,?)';
                    const values = [decoded.email, twit_id]
                    con.query(sql, values, (err) => { 
                        if (err) reject(err);
                        res.render('feed');
                    });
                }
            });
        });
    } catch (error) {
        console.log(error);
    }
}
module.exports.likecount_get = async (req, res) => {
    try {
        const twit_id = req.params.id;
        await new Promise((resolve, reject) => {
            con.query(`SELECT COUNT(twit_id) as likes FROM likes WHERE twit_id = ${twit_id}`, (err, result) => {
                if (err) reject(err);
                res.json(result);
            });
        });
    } catch (error) {
        console.log(error);
    }
}

//unlike
module.exports.unlike_get = async (req, res) => {
    try {
        const twit_id = req.params.id;  
        const token = req.headers.auth;
        await new Promise((resolve, reject) => {
            jwt.verify(token, process.env.JWT_SECRET_KEY, (err, decoded) => {
                if(err){
                    console.log('Token is Invalid');
                }else{
                    // console.log('Decoded Token: ',decoded);
                    const sql = `DELETE FROM likes WHERE twit_id = ${twit_id} AND user_email = '${decoded.email}'`;
                    con.query(sql, (err) => { 
                        if (err) reject(err);
                        res.json({message: 'Successful'});
                    });
                }
            });
        });   
    } catch (error) {
        console.log(error);
    }
}

module.exports.likedtwits_get = async (req, res) => {
    try {
        const token = req.headers.auth;
        await new Promise((resolve, reject) => {
            jwt.verify(token, process.env.JWT_SECRET_KEY, (err, decoded) => {
                if(err){
                    console.log('Token is Invalid');
                }else{
                    // console.log('Decoded Token: ',decoded);
                    const sql = `SELECT * FROM likes WHERE user_email = '${decoded.email}'`;
                    con.query(sql, (err, result) => { 
                        if (err) reject(err);
                        res.json(result);
                    });
                }
            });
        });   
    } catch (error) {
        console.log(error);
    }
}

//retwit
module.exports.retwit_get = async (req, res) => {
    try {
        const twit_id = req.params.id;
        const token = req.headers.auth;
        await new Promise((resolve, reject) => {
            jwt.verify(token, process.env.JWT_SECRET_KEY, (err, decoded) => {
                if(err){
                    console.log('Token is Invalid');
                }else{
                    // console.log('Decoded Token: ',decoded);
                    con.query(`SELECT * FROM register WHERE email = '${decoded.email}'`, (err, result) => {
                        if (err) reject(err);
                        const sql = `INSERT INTO twits (retwit_id, user_id, user_email, user_profile) VALUES (?,?,?,?)`;
                        const value = [twit_id, result[0].r_no, result[0].email, result[0].profile];
                        con.query(sql, value, (err) => {
                            if (err) reject(err);
                            res.redirect('/feed');
                        });
                    });
                }
            });
        });
    } catch (error) {
        console.log(error);
    }
}

//update profile
module.exports.updateprofile_post =async (req, res) => {
    try {
        const token = req.headers.auth;
        await new Promise((resolve, reject) => {
            jwt.verify(token, process.env.JWT_SECRET_KEY, (err, decoded) => {
                if (err) {
                    console.log('Token is Invalid');
                } else {
                    
                    // console.log('Decoded Token: ',decoded);
                    const username = req.body.username || decoded.username;
                    const bio = req.body.bio || '';
                    const profile = (req.file) ? req.file.path : decoded.profile;

                    const sql = `UPDATE register SET username = '${username}', bio = '${bio}', profile = '${profile}' WHERE email = '${decoded.email}'`;
                    con.query(sql, (err) => {
                        if (err) reject(err);
                        con.query(`UPDATE twits SET user_profile = '${profile}' WHERE user_email = '${decoded.email}'`, (err) => {
                            if (err) reject(err);
                            res.json({message: 'success'})
                       })
                    });
                }
            });
        });
    } catch (error) {
        console.log(error);
    }
    
}