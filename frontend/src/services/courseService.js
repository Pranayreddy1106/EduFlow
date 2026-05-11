import api from './api';

export const courseService = {
  getAllCourses: async () => {
    const res = await api.get('/courses');
    return res.data.courses || res.data || [];
  },

  getCourseById: async (courseId) => {
    const res = await api.get(`/courses/${courseId}`);
    return res.data.course || res.data;
  },

  getMyCourses: async () => {
    const res = await api.get('/courses/my');
    return res.data.courses || [];
  },

  checkEnrollment: async (courseId) => {
    const res = await api.get(`/courses/${courseId}/is-enrolled`);
    return Boolean(res.data.enrolled);
  },

  enrollCourse: async (courseId) => {
    const res = await api.post(`/courses/${courseId}/enroll`);
    return res.data;
  },

  createCourse: async (course) => {
    const res = await api.post('/courses', course);
    return res.data.course;
  },
};

export default courseService;
