import { useState, useEffect, useContext, useCallback } from 'react';
import RoomList from './RoomList';
import ChatWindow from './ChatWindow';
import chatService from '../../services/chatService';
import courseService from '../../services/courseService';
import { AuthContext } from '../../context/AuthContext';
import Loading from '../common/Loading';

export default function ChatBox() {
  const { user } = useContext(AuthContext);
  const [courses, setCourses] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chatLoading, setChatLoading] = useState(false);
  const [error, setError] = useState('');

  // Connect to socket and load user's courses
  useEffect(() => {
    const initialize = async () => {
      try {
        // Connect socket
        if (!chatService.isConnected()) {
          chatService.connect();
        }

        // Load user's courses (enrolled courses for students, created courses for instructors)
        if (user) {
          let courseList = [];
          if (user.role === 'student') {
            courseList = await courseService.getMyCourses();
          } else if (user.role === 'instructor') {
            courseList = await courseService.getMyCourses();
          } else if (user.role === 'admin') {
            courseList = await courseService.getAllCourses();
          }
          setCourses(courseList);
        }
      } catch (err) {
        console.error('Error initializing chat:', err);
        setError('Failed to load chat');
      } finally {
        setLoading(false);
      }
    };

    initialize();

    return () => {
      if (selectedRoom) {
        chatService.leaveRoom(selectedRoom);
      }
    };
  }, [user]);

  // Join selected room
  useEffect(() => {
    if (!selectedRoom || !chatService.isConnected()) return;

    setChatLoading(true);
    setMessages([]);

    chatService.joinRoom(selectedRoom, (response) => {
      if (response?.type === 'load_messages') {
        setMessages(response.data.messages || []);
        setChatLoading(false);
      } else if (response?.type === 'receive_message') {
        setMessages((prev) => [...prev, response.message]);
      } else if (response?.type === 'user_joined') {
        // Optionally show join notification
        console.log('User joined:', response.data.userName);
      } else if (response?.type === 'user_left') {
        console.log('User left:', response.data.userName);
      }
    });

    return () => {
      chatService.leaveRoom(selectedRoom);
    };
  }, [selectedRoom]);

  const handleSelectRoom = (courseId) => {
    setSelectedRoom(courseId);
  };

  const handleSendMessage = useCallback((message) => {
    setMessages((prev) => [...prev, { message, timestamp: new Date() }]);
  }, []);

  if (loading) return <Loading />;

  const selectedCourse = courses.find((c) => c._id === selectedRoom);
  const courseName = selectedCourse?.title || 'Chat Room';

  return (
    <div className='grid grid-cols-12 gap-6 p-6 h-full'>
      <RoomList
        courses={courses}
        selectedRoom={selectedRoom}
        onSelectRoom={handleSelectRoom}
      />
      <ChatWindow
        courseId={selectedRoom}
        courseName={courseName}
        messages={messages}
        onSendMessage={handleSendMessage}
        loading={chatLoading}
      />
    </div>
  );
}
