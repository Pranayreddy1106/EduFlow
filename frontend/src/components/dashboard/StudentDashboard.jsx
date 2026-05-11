import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import courseService from '../../services/courseService';
import userService from '../../services/userService';
import progressService from '../../services/progressService';

export default function StudentDashboard() {
  const [courses, setCourses] = useState([]);
  const [progress, setProgress] = useState([]);
  const [stats, setStats] = useState({
    totalCoursesEnrolled: 0,
    totalCertificates: 0,
    averageQuizScore: 0,
    totalQuizzesAttempted: 0,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [myCourses, myStats, myProgress] = await Promise.all([
          courseService.getMyCourses(),
          userService.getMyStats(),
          progressService.getAllProgress(),
        ]);

        setCourses(myCourses);
        setStats(myStats);
        setProgress(myProgress);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load dashboard');
      }
    };

    loadDashboard();
  }, []);

  const progressFor = (courseId) => {
    const item = progress.find((entry) => {
      const id = entry.courseId?._id || entry.courseId;
      return id === courseId;
    });

    if (!item) return 0;
    const completed = item.completedLectures?.length || 0;
    const total = courses.find((course) => course._id === courseId)?.lectures?.length || completed;
    return total ? Math.round((completed / total) * 100) : 0;
  };

  return (
    <div className='grid grid-cols-12 gap-8'>
      {error && (
        <div className='col-span-12 bg-red-500/15 border border-red-500 text-red-300 rounded-2xl p-4'>
          {error}
        </div>
      )}

      <div className='col-span-12 lg:col-span-8 bg-card rounded-3xl p-8 border border-border'>
        <h2 className='text-2xl font-bold mb-6'>Continue Learning</h2>

        {courses.length === 0 ? (
          <div className='bg-dark rounded-2xl border border-border p-8'>
            <p className='text-gray-400 mb-5'>You have not enrolled in a course yet.</p>
            <Link to='/courses' className='inline-flex bg-primary px-5 py-3 rounded-xl font-semibold'>
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
            {courses.map((course) => {
              const percent = progressFor(course._id);
              const firstLecture = course.lectures?.[0]?._id;

              return (
                <div key={course._id} className='bg-dark rounded-2xl p-4 border border-border'>
                  <img
                    src={course.thumbnail || 'https://via.placeholder.com/640x360?text=Course'}
                    alt={course.title}
                    className='w-full h-36 object-cover rounded-xl mb-4'
                  />
                  <h3 className='font-semibold text-lg'>{course.title}</h3>
                  <div className='mt-4 bg-card h-2 rounded-full overflow-hidden'>
                    <div className='bg-primary h-full' style={{ width: `${percent}%` }} />
                  </div>
                  <div className='flex items-center justify-between mt-4 text-sm'>
                    <span className='text-gray-400'>{percent}% complete</span>
                    <Link
                      to={
                        firstLecture
                          ? `/courses/${course._id}/lectures/${firstLecture}`
                          : `/courses/${course._id}`
                      }
                      className='text-primary font-semibold'
                    >
                      Resume
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className='col-span-12 lg:col-span-4 bg-card rounded-3xl p-8 border border-border'>
        <h2 className='text-2xl font-bold mb-6'>Your Stats</h2>

        <div className='space-y-4'>
          <Stat label='Courses Enrolled' value={stats.totalCoursesEnrolled || courses.length} />
          <Stat label='Certificates Earned' value={stats.totalCertificates || 0} />
          <Stat label='Quizzes Attempted' value={stats.totalQuizzesAttempted || 0} />
          <Stat label='Average Score' value={`${stats.averageQuizScore || 0}%`} />
        </div>

        <Link
          to='/certificates'
          className='mt-6 block text-center bg-primary py-3 rounded-xl font-semibold hover:bg-purple-700 transition'
        >
          View Certificates
        </Link>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className='bg-dark p-5 rounded-2xl border border-border/50'>
      <p className='text-gray-400 text-sm'>{label}</p>
      <p className='text-3xl font-bold text-primary mt-2'>{value}</p>
    </div>
  );
}
