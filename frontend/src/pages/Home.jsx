import { useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaCertificate, FaPlay, FaRegCheckCircle, FaTrophy } from 'react-icons/fa';
import Navbar from '../components/common/Navbar';
import courseService from '../services/courseService';
import { AuthContext } from '../context/AuthContext';

export default function Home() {
  const { user } = useContext(AuthContext);
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const items = await courseService.getAllCourses();
        setCourses(items);
      } catch {
        setCourses([]);
      }
    };

    loadCourses();
  }, []);

  const stats = useMemo(() => {
    const instructors = new Set(
      courses.map((course) => course.instructor?._id || course.instructor).filter(Boolean)
    );
    const categories = new Set(courses.map((course) => course.category).filter(Boolean));
    const lectures = courses.reduce((total, course) => total + (course.lectures?.length || 0), 0);

    return [
      { label: 'Courses', value: courses.length },
      { label: 'Instructors', value: instructors.size },
      { label: 'Categories', value: categories.size },
      { label: 'Lessons', value: lectures },
    ];
  }, [courses]);

  const featuredCourses = courses.slice(0, 3);
  const primaryLink = user ? '/dashboard' : '/register';
  const primaryText = user ? 'Open Dashboard' : 'Start Learning';

  return (
    <div>
      <Navbar />

      <main>
        <section className='px-6 md:px-10 lg:px-20 py-14 md:py-20'>
          <div className='grid grid-cols-1 lg:grid-cols-12 gap-10 items-center'>
            <div className='lg:col-span-7 max-w-3xl'>
              <p className='text-primary font-semibold mb-4'>Course platform for students and instructors</p>
              <h1 className='text-4xl md:text-6xl font-black leading-tight tracking-tight'>
                Learn from real courses. Teach with simple tools.
              </h1>
              <p className='mt-6 text-gray-400 text-lg md:text-xl leading-relaxed'>
                Browse courses from the API, enroll as a student, watch embedded video lessons,
                complete quizzes, and receive certificates automatically after course completion.
              </p>

              <div className='flex flex-col sm:flex-row gap-3 mt-9'>
                <Link
                  to={primaryLink}
                  className='inline-flex justify-center rounded-full bg-primary px-7 py-3 font-semibold text-white shadow-sm hover:opacity-90 transition'
                >
                  {primaryText}
                </Link>
                <Link
                  to='/courses'
                  className='inline-flex justify-center rounded-full border border-border px-7 py-3 font-semibold hover:border-primary hover:text-primary transition'
                >
                  Browse Courses
                </Link>
              </div>
            </div>

            <div className='lg:col-span-5'>
              <div className='rounded-[2rem] border border-border bg-card p-5 shadow-sm'>
                <div className='aspect-video rounded-3xl bg-dark border border-border flex items-center justify-center'>
                  <div className='grid h-16 w-16 place-items-center rounded-full bg-primary text-white'>
                    <FaPlay />
                  </div>
                </div>
                <div className='mt-5 space-y-3'>
                  {(featuredCourses.length ? featuredCourses : [{ title: 'Create your first course' }]).map((course) => (
                    <Link
                      key={course._id || course.title}
                      to={course._id ? `/courses/${course._id}` : '/dashboard'}
                      className='flex items-center justify-between rounded-2xl border border-border bg-dark p-4 hover:border-primary transition'
                    >
                      <div>
                        <p className='font-semibold'>{course.title}</p>
                        <p className='text-sm text-gray-400'>
                          {course.category || 'No category yet'}
                        </p>
                      </div>
                      <FaRegCheckCircle className='text-primary' />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className='px-6 md:px-10 lg:px-20 pb-10'>
          <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
            {stats.map((item) => (
              <div key={item.label} className='rounded-3xl border border-border bg-card p-6'>
                <p className='text-3xl font-black text-primary'>{item.value}</p>
                <p className='text-gray-400 mt-1'>{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className='px-6 md:px-10 lg:px-20 py-14 border-t border-border'>
          <div className='mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4'>
            <div>
              <h2 className='text-3xl md:text-4xl font-black'>One workflow, two roles</h2>
              <p className='text-gray-400 mt-3 max-w-2xl'>
                Students and instructors now use different interfaces built around the documented API routes.
              </p>
            </div>
            <Link to='/courses' className='text-primary font-semibold'>
              View all courses
            </Link>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-5'>
            <Feature
              icon={<FaPlay />}
              title='Video lessons'
              text='Instructors paste a video URL and students watch it directly inside the lecture page.'
            />
            <Feature
              icon={<FaTrophy />}
              title='Course quizzes'
              text='Each course can have one quiz with multiple questions and automatic scoring.'
            />
            <Feature
              icon={<FaCertificate />}
              title='Certificates'
              text='Completed courses generate certificates that appear in the student certificate area.'
            />
          </div>
        </section>
      </main>
    </div>
  );
}

function Feature({ icon, title, text }) {
  return (
    <div className='rounded-3xl border border-border bg-card p-7'>
      <div className='mb-5 grid h-11 w-11 place-items-center rounded-2xl bg-primary text-white'>
        {icon}
      </div>
      <h3 className='text-xl font-bold'>{title}</h3>
      <p className='text-gray-400 mt-3 leading-relaxed'>{text}</p>
    </div>
  );
}
