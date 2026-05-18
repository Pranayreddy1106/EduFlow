import { Link, useNavigate, useParams } from 'react-router-dom';
import { useContext, useEffect, useMemo, useState } from 'react';
import Navbar from '../components/common/Navbar';
import Loading from '../components/common/Loading';
import courseService from '../services/courseService';
import paymentService from '../services/paymentService';
import { AuthContext } from '../context/AuthContext';
import { FaPlay, FaStar } from 'react-icons/fa';
import { formatDuration } from '../utils/video';

export default function CourseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const courseData = await courseService.getCourseById(id);
        setCourse(courseData);

        if (user?.role === 'student') {
          const isEnrolled = await courseService.checkEnrollment(id);
          setEnrolled(isEnrolled);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Course not found');
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [id, user?.role]);

  const isInstructorOwner = useMemo(() => {
    const instructorId = course?.instructor?._id || course?.instructor;
    return user?.role === 'instructor' && instructorId === user?.id;
  }, [course, user]);

  const canWatch = enrolled || isInstructorOwner || user?.role === 'admin';

  const handleEnroll = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'student') {
      setError('Only students can enroll in courses');
      return;
    }

    setActionLoading(true);
    setError('');
    setMessage('');

    try {
      if (Number(course.price) > 0) {
        await paymentService.createPayment(course._id);
      } else {
        await courseService.enrollCourse(course._id);
      }
      setEnrolled(true);
      setMessage('Enrollment successful. You can start learning now.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to enroll');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <Loading />;

  if (!course) {
    return (
      <div>
        <Navbar />
        <div className='min-h-screen flex items-center justify-center'>
          <p className='text-2xl text-gray-400'>{error || 'Course not found'}</p>
        </div>
      </div>
    );
  }

  const students = Array.isArray(course.students) ? course.students.length : course.students || 0;
  const firstLecture = course.lectures?.[0]?._id;

  return (
    <div>
      <Navbar />

      <div className='w-full h-80 md:h-96 bg-card'>
        <img
          src={course.thumbnail || 'https://via.placeholder.com/1200x500?text=Course'}
          alt={course.title}
          className='w-full h-full object-cover'
        />
      </div>

      <div className='px-6 md:px-10 lg:px-20 py-12'>
        {(error || message) && (
          <div
            className={`rounded-2xl border p-4 mb-8 ${
              error
                ? 'bg-red-500/15 border-red-500 text-red-300'
                : 'bg-green-500/15 border-green-500 text-green-300'
            }`}
          >
            {error || message}
          </div>
        )}

        <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
          <div className='lg:col-span-2'>
            <h1 className='text-3xl md:text-5xl font-bold mb-4'>{course.title}</h1>

            <div className='flex flex-wrap items-center gap-6 mb-8'>
              <div className='flex items-center gap-2'>
                <FaStar className='text-yellow-400' />
                <span>{course.averageRating || 'New'}</span>
              </div>
              <span className='text-gray-400'>{students} students</span>
              <span className='text-gray-400'>{course.category || 'General'}</span>
            </div>

            <p className='text-xl text-gray-300 mb-8'>{course.description}</p>

            <div className='bg-card rounded-3xl p-8 border border-border'>
              <div className='flex items-center justify-between gap-4 mb-6'>
                <h2 className='text-2xl font-bold'>Course Content</h2>
                {canWatch && (
                  <Link to={`/quiz/${course._id}`} className='text-primary font-semibold'>
                    Open Quiz
                  </Link>
                )}
              </div>

              <div className='space-y-4'>
                {course.lectures?.length ? (
                  course.lectures.map((lecture) => {
                    const isAvailable = canWatch || lecture.isPreview;
                    const content = (
                      <div className='bg-dark p-4 rounded-xl border border-border hover:border-primary transition flex items-center gap-4'>
                        <FaPlay className='text-primary' />
                        <div className='flex-1'>
                          <p className='font-semibold'>{lecture.title}</p>
                          <p className='text-sm text-gray-400'>
                            {formatDuration(lecture.duration)}
                            {lecture.isPreview ? ' · Preview' : ''}
                          </p>
                        </div>
                      </div>
                    );

                    return isAvailable ? (
                      <Link
                        key={lecture._id}
                        to={`/courses/${course._id}/lectures/${lecture._id}`}
                      >
                        {content}
                      </Link>
                    ) : (
                      <div key={lecture._id} className='opacity-60'>
                        {content}
                      </div>
                    );
                  })
                ) : (
                  <p className='text-gray-400'>No lectures available yet</p>
                )}
              </div>
            </div>
          </div>

          <div>
            <div className='bg-card rounded-3xl p-8 border border-border sticky top-24'>
              <p className='text-4xl font-bold mb-6 text-primary'>
                {course.price ? `$${course.price}` : 'Free'}
              </p>

              {canWatch ? (
                <div className='space-y-4'>
                  <Link
                    to={firstLecture ? `/courses/${course._id}/lectures/${firstLecture}` : '#'}
                    className='block text-center bg-primary w-full py-4 rounded-xl font-semibold hover:bg-purple-700 transition'
                  >
                    Start Learning
                  </Link>
                  <Link
                    to={`/chat/${course._id}`}
                    className='block text-center bg-dark border border-primary text-primary w-full py-4 rounded-xl font-semibold hover:bg-primary hover:text-white transition'
                  >
                    Join Course Chat
                  </Link>
                </div>
              ) : (
                <button
                  onClick={handleEnroll}
                  disabled={actionLoading}
                  className='bg-primary w-full py-4 rounded-xl font-semibold hover:bg-purple-700 transition mb-4 disabled:opacity-60'
                >
                  {actionLoading ? 'Enrolling...' : 'Enroll Now'}
                </button>
              )}

              <div className='mt-8 space-y-4'>
                <div>
                  <p className='text-sm text-gray-400'>Instructor</p>
                  <p className='font-semibold'>{course.instructor?.name || 'Unknown'}</p>
                </div>

                <div>
                  <p className='text-sm text-gray-400'>Lectures</p>
                  <p className='font-semibold'>{course.lectures?.length || 0}</p>
                </div>

                <div>
                  <p className='text-sm text-gray-400'>Category</p>
                  <p className='font-semibold capitalize'>{course.category || 'General'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
