import io from 'socket.io-client';
import tokenManager from '../utils/tokenManager';

class ChatService {
  constructor() {
    this.socket = null;
    this.currentCourseId = null;
  }

  connect() {
    if (this.socket?.connected) return;

    const SOCKET_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
    
    this.socket = io(SOCKET_URL, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket.id);
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinRoom(courseId, callback) {
    if (!this.socket?.connected) {
      console.error('Socket not connected');
      return;
    }

    const token = tokenManager.getToken();
    if (!token) {
      console.error('No token available');
      return;
    }

    this.currentCourseId = courseId;

    this.socket.emit('join_room', { token, courseId }, (response) => {
      if (callback) callback(response);
    });

    // Listen for initial load of messages
    this.socket.on('load_messages', (data) => {
      if (callback) callback({ type: 'load_messages', data });
    });

    // Listen for new user joined
    this.socket.on('user_joined', (data) => {
      if (callback) callback({ type: 'user_joined', data });
    });

    // Listen for received messages
    this.socket.on('receive_message', (message) => {
      if (callback) callback({ type: 'receive_message', message });
    });

    // Listen for user left
    this.socket.on('user_left', (data) => {
      if (callback) callback({ type: 'user_left', data });
    });
  }

  leaveRoom(courseId) {
    if (!this.socket?.connected) return;

    const token = tokenManager.getToken();
    this.socket.emit('leave_room', { token, courseId });
    this.currentCourseId = null;
  }

  sendMessage(courseId, message, callback) {
    if (!this.socket?.connected) {
      console.error('Socket not connected');
      return;
    }

    const token = tokenManager.getToken();
    this.socket.emit('send_message', { token, courseId, message }, (response) => {
      if (callback) callback(response);
    });
  }

  getRoomInfo(courseId, callback) {
    if (!this.socket?.connected) {
      console.error('Socket not connected');
      return;
    }

    const token = tokenManager.getToken();
    this.socket.emit('get_room_info', { token, courseId }, (response) => {
      if (callback) callback(response);
    });
  }

  onTyping(courseId, callback) {
    this.socket?.on('user_typing', (data) => {
      if (callback) callback(data);
    });
  }

  isConnected() {
    return this.socket?.connected || false;
  }
}

export default new ChatService();
