
export const socketHandler = (io) => {
    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);
        socket.on('join-project', (projectId) => {
            socket.join(`project-${projectId}`);
            console.log(`User joined project: ${projectId}`);
        });
        socket.on('task-updated', (data) => {
            socket.to(`project-${data.projectId}`)
                .emit('task-updated', data);
        });
        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);
        });

    });

};
