import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import certificateService from '../services/certificateService';
import courseService from '../services/courseService';

export default function CertificatesPage() {
  const [courses, setCourses] = useState([]);
  const [certificates, setCertificates] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    const loadCertificates = async () => {
      try {
        const myCourses = await courseService.getMyCourses();
        setCourses(myCourses);

        const entries = await Promise.all(
          myCourses.map(async (course) => {
            try {
              const certificate = await certificateService.getCertificate(course._id);
              return [course._id, certificate];
            } catch {
              return [course._id, null];
            }
          })
        );

        setCertificates(
          entries.reduce((items, [courseId, certificate]) => {
            if (certificate) items[courseId] = certificate;
            return items;
          }, {})
        );
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load certificates');
      }
    };

    loadCertificates();
  }, []);

  const certifiedCourses = courses.filter((course) => certificates[course._id]);

  return (
    <div>
      <Navbar />

      <div className='p-6 md:p-10'>
        <div className='flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10'>
          <div>
            <h1 className='text-3xl md:text-5xl font-black'>Certificates</h1>
            <p className='text-gray-400 mt-3'>
              Certificates appear here automatically after you complete every lecture in a course.
            </p>
          </div>
          <Link
            to='/dashboard'
            className='inline-flex justify-center rounded-full border border-border px-5 py-3 font-semibold hover:border-primary hover:text-primary transition'
          >
            Back to Dashboard
          </Link>
        </div>

        {error && (
          <div className='bg-red-500/15 border border-red-500 text-red-300 rounded-2xl p-4 mb-8'>
            {error}
          </div>
        )}

        {certifiedCourses.length === 0 ? (
          <div className='rounded-3xl border border-border bg-card p-10 text-center'>
            <p className='text-2xl font-bold'>No certificates yet</p>
            <p className='text-gray-400 mt-3'>
              Finish all lectures in an enrolled course and your certificate will be created automatically.
            </p>
            <Link
              to='/courses'
              className='mt-6 inline-flex rounded-full bg-primary px-6 py-3 font-semibold text-white hover:opacity-90 transition'
            >
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {certifiedCourses.map((course) => {
              const certificate = certificates[course._id];

              return (
                <div key={course._id} className='bg-card rounded-3xl p-8 border border-border'>
                  <div className='bg-dark h-36 rounded-2xl mb-5 flex items-center justify-center text-primary text-3xl font-black'>
                    Certified
                  </div>
                  <h3 className='text-xl font-bold'>{course.title}</h3>
                  <p className='text-gray-400 text-sm mt-3'>
                    ID: {certificate.certificateId || certificate._id}
                  </p>
                  <p className='text-gray-400 text-sm mt-1'>
                    Issued: {new Date(certificate.issuedAt || certificate.createdAt).toLocaleDateString()}
                  </p>
                  <Link
                    to={`/courses/${course._id}`}
                    className='mt-5 inline-flex w-full justify-center rounded-full bg-primary py-3 font-semibold text-white hover:opacity-90 transition'
                  >
                    View Course
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
