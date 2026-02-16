import { Server } from "socket.io";

let ioInstance = null;
const userIdToSocketId = new Map();
const socketIdToUserId = new Map();

export function initSocket(httpServer, corsOrigin = 'http://localhost:5173') {
    ioInstance = new Server(httpServer, {
        cors: { origin: corsOrigin, credentials: true }
    });

    ioInstance.on('connection', (socket) => {
        const { userId } = socket.handshake.query || {};
        if (userId) {
            userIdToSocketId.set(String(userId), socket.id);
            socketIdToUserId.set(socket.id, String(userId));
        }

        socket.on('disconnect', () => {
            const uid = socketIdToUserId.get(socket.id);
            if (uid) {
                userIdToSocketId.delete(uid);
                socketIdToUserId.delete(socket.id);
            }
        });
    });

    return ioInstance;
}

export function getIO() {
    if (!ioInstance) throw new Error('Socket.io not initialized');
    return ioInstance;
}

export function emitToUser(userId, event, payload) {
    if (!ioInstance) return;
    const socketId = userIdToSocketId.get(String(userId));
    if (socketId) ioInstance.to(socketId).emit(event, payload);
}





