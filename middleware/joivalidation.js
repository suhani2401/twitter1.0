const Joi = require('joi');

//joi schema for Register
const registerSchema = async (req, res, next) => {
    const JoiSchema = Joi.object({
        username: Joi.string().required().trim().min(5).max(40).messages({
            'string.empty': 'Username is a required field.',
            'string.min': 'Username should have a minimum length of 5',
            'string.max': 'Username should have a maximum length of 40.'
          }),
        email: Joi.string().required().trim().email({ minDomainSegments: 2, tlds: { allow: ['com', 'net'] } }).messages({
            'string.empty': 'Email is a required field.',
            'string.email': 'Please enter a valid Email address.',
            'string.emailDomain': 'Email domain must be either .com or .net'
          }),
        Mobile: Joi.string().required().pattern(new RegExp('^(?=.*[0-9])')).trim().length(10).message({
            'string.empty': 'Mobile Number is a required field.',
            'string.pattern.base': 'Mobile Number is not valid',
            'string.length': 'Mobile Number should have a length of 10.'
        }),
        profile: Joi.string().required().trim().messages({
            'any.required': 'You need to upload your Profile Picture'
        })
    });
    const data = {
        username: req.body.username,
        email: req.body.email,
        Mobile: req.body.mobile_no,
        profile: req.file
    }
    const { error } = JoiSchema.validate(data, { abortEarly: false });
    console.log(error);

    if(!error){
        next();
    }else{
        res.status(401).json({ message: 'Enter Correct value to your fileds', details: error.details[0].message });
    }
}

const passwordSchema = async (req, res, next) => {
    const JoiSchema = Joi.object({
        password: Joi.string().required().trim().min(8).pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})')).messages({
            'string.empty': 'Password is a required field.',
            'string.min': 'Password should have a length of at least 8 characters.',
            'string.pattern.base': 'Password must have at least 1 uppercase letter, 1 lowercase letter, 1 special character, and 1 number (e.g., "Abc@123").'
        }),  
        c_password: Joi.string().required().valid(Joi.ref('password')).messages({
            'string.empty': 'Confirm Password is a required field.',
            'any.only': 'Passwords must match.'
        })
    });

    const data = {
        password: req.body.password,
        c_password: req.body.c_password
    }
    const { error } = JoiSchema.validate(data, { abortEarly: false });
    console.log(error);

    if (!error) {
        next();
    } else {
        res.status(401).json({ message: 'Enter correct password.', details: error.details[0].message });
    }
};


//joischema for login
// const loginSchema = async (req, res, next) => {
//     const JoiSchema = Joi.object({
//         email: Joi.string().required().trim().email({ minDomainSegments: 2, tlds: { allow: ['com', 'net'] } }).messages({
//             'string.empty': 'Email is a required field.',
//             'string.email': 'Please enter a valid Email address.',
//             'string.emailDomain': 'Email domain must be either .com or .net'
//         }),
//         Password: Joi.string().required().trim().min(8).pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})')).message({
//             'string.empty': 'Password is a required field',
//             'string.min': 'Password should have length of 8',
//             'string.pattern.base': `Password must have 1 uppercase, 1 lowercase, 1 special character and 1 number for example: 'Abc@123'`
//         })   
//     });
//     const data = {
//         email: req.body.email,
//         Password: req.body.password
//     }
//     const { error } = JoiSchema.validate(data, { abortEarly: false });
//     console.log(error);

//     if(!error){
//         next();
//     }
//     else{
//         res.status(401).json({ message: 'Enter Correct value to your fileds', details: error.details.map(err=> err.message) });
//     }
// };

const twitSchema = async (req, res, next) => {
    const JoiSchema = Joi.object({
        content: Joi.string().required().trim().messages({
            'string.empty': "You can't post empty tweet."
        }) 
    });
    const data = {
        content: req.body.content
    }
    const { error } = JoiSchema.validate(data, { abortEarly: false });
    console.log(error);

    if(!error){
        next();
    }
    else{
        res.status(401).json({ message: 'Enter Correct value to your fileds', details: error.details.map(err=> err.message) });
    }
};
module.exports = { registerSchema, passwordSchema, twitSchema };