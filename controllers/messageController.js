const Message = require('../models/Message');


exports.sendMessage = async (req, res) => {
    try {
        const { text } = req.body;
        
        const newMessage = new Message({
            sender: req.user.userId,
            text
        });
        await newMessage.save();
        res.status(201).json(newMessage);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка при отправке' });
    }
};


exports.getMessages = async (req, res) => {
    try {
        const messages = await Message.find().populate('sender', 'email');
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка при получении' });
    }
};