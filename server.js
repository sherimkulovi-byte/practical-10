require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');


const authRoutes = require('./routes/authRoutes');
const messageRoutes = require('./routes/messageRoutes');

const app = express();


app.use(express.json()); 
app.use(cors());         


mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ База данных подключена успешно'))
    .catch(err => console.error('❌ Ошибка подключения к базе:', err));


app.use('/auth', authRoutes);       
app.use('/messages', messageRoutes); 


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Сервер мессенджера запущен на порту ${PORT}`);
});