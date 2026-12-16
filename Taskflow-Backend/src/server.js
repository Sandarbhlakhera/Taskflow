import 'dotenv/config';
import app from './app.js';
import {createServer} from 'http';
import {Server} from 'socket.io';
import { socketHandler } from './socket/socketHandler.js';


const PORT = process.env.PORT || 5000;  
const httpServer = createServer(app);

const io=new Server(httpServer,{
    cors:{
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        methods: ['GET', 'POST', 'PATCH', 'DELETE']
    }
});

socketHandler(io);

httpServer.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
});