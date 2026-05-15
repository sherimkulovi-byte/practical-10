const User = require('../models/User');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');


const transporter = nodemailer.createTransport({
    service: 'gmail', 
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});


exports.sendOTP = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: 'Email обязателен' });

        
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        const otpExpires = new Date(Date.now() + 5 * 60 * 1000); 

        
        let user = await User.findOne({ email });
        if (!user) {
            user = new User({ email });
        }
        
        user.otp = otp;
        user.otpExpires = otpExpires;
        await user.save();

        
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Ваш код подтверждения (OTP)',
            text: `Ваш код: ${otp}. Он действителен 5 минут.`
        });

        res.status(200).json({ message: 'OTP код отправлен на почту' });
    } catch (error) {
        res.status(500).json({ message: 'Ошибка сервера', error: error.message });
    }
};


exports.verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: 'Пользователь не найден' });

        
        if (user.otp !== otp) {
            return res.status(400).json({ message: 'Неверный код' });
        }
        if (user.otpExpires < new Date()) {
            return res.status(400).json({ message: 'Код истек. Запросите новый.' });
        }

        
        user.isActive = true;
        user.otp = undefined;
        user.otpExpires = undefined;
        await user.save();

        
        const token = jwt.sign(
            { userId: user._id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.status(200).json({ 
            message: 'Пользователь успешно активирован', 
            token 
        });
    } catch (error) {
        res.status(500).json({ message: 'Ошибка сервера', error: error.message });
    }
};