import { Link, useParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import Navbar from '../components/common/Navbar';
import Loading from '../components/common/Loading';
import lectureService from '../services/lectureService';
import progressService from '../services/progressService';
import { formatDuration, getEmbedUrl } from '../utils/video';

export default function LectureView() {
  const { courseId, id } = useParams();
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadLectures = async () => {
      if (!courseId) {
        setError('Open this lecture from a course page so the course context is available.');
        setLoading(false);
        return;
      }

      try {
        const items = await lectureService.getLectures(courseId);
        setLectures(items);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load lecture');
      } finally {
        setLoading(false);
      }
    };

    loadLectures();
  }, [courseId]);

  const activeLecture = useMemo(
    () => lectures.find((lecture) => lecture._id === id) || lectures[0],
    [lectures, id]
  );

  const markComplete = async () => {
    if (!activeLecture) return;

    try {
      const result = await progressService.updateProgress({
        courseId,
        lectureId: activeLecture._id,
        timestamp: 0,
      });
      setMessage(
        result.certificate
          ? 'Course complete. Your certificate is ready in Certificates.'
          : 'Progress updated'
      );
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update progress');
      setMessage('');
    }
  };

  if (loading) return <Loading />;

  if (!activeLecture) {
    return (
      <div>
        <Navbar />
        <div className='min-h-screen flex items-center justify-center px-6 text-center'>
          <p className='text-2xl text-gray-400'>{error || 'Lecture not found'}</p>
        </div>
      </div>
    );
  }

  const videoUrl = activeLecture.embedUrl || getEmbedUrl(activeLecture.videoUrl);

  return (
    <div>
      <Navbar />

      <div className='grid grid-cols-12 gap-6 p-6'>
        <div className='col-span-12 lg:col-span-9'>
          {(error || message) && (
            <div
              className={`rounded-2xl border p-4 mb-6 ${
                error
                  ? 'bg-red-500/15 border-red-500 text-red-300'
                  : 'bg-green-500/15 border-green-500 text-green-300'
              }`}
            >
              {error || message}
            </div>
          )}

          <div className='bg-black rounded-3xl aspect-video overflow-hidden border border-border'>
            <iframe
              src={videoUrl}
              title={activeLecture.title}
              className='w-full h-full'
              allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
              allowFullScreen
            />
          </div>

          <div className='mt-6 bg-card rounded-3xl p-8 border border-border'>
            <div className='flex flex-col md:flex-row md:items-start md:justify-between gap-4'>
              <div>
                <h2 className='text-3xl font-bold mb-3'>{activeLecture.title}</h2>
                <p className='text-gray-400'>{activeLecture.description || 'No description added.'}</p>
              </div>
              <button
                onClick={markComplete}
                className='bg-primary px-5 py-3 rounded-xl font-semibold hover:bg-purple-700 transition'
              >
                Mark Complete
              </button>
            </div>

            <div className='mt-8'>
              <h3 className='text-2xl font-bold mb-4'>Resources</h3>
              <div className='space-y-3'>
                {activeLecture.resources?.length ? (
                  activeLecture.resources.map((resource) => (
                    <a
                      key={`${resource.title}-${resource.url}`}
                      href={resource.url}
                      target='_blank'
                      rel='noreferrer'
                      className='block bg-dark p-4 rounded-xl border border-border hover:border-primary transition'
                    >
                      {resource.title || resource.url}
                    </a>
                  ))
                ) : (
                  <p className='text-gray-400'>No resources attached to this lecture.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className='col-span-12 lg:col-span-3'>
          <div className='bg-card rounded-3xl p-6 border border-border sticky top-24'>
            <h3 className='text-xl font-bold mb-4'>Course Lectures</h3>

            <div className='space-y-3'>
              {lectures.map((lecture) => (
                <Link
                  key={lecture._id}
                  to={`/courses/${courseId}/lectures/${lecture._id}`}
                  className={`block p-4 rounded-xl border transition ${
                    lecture._id === activeLecture._id
                      ? 'bg-primary/20 border-primary'
                      : 'bg-dark border-border hover:border-primary'
                  }`}
                >
                  <p className='font-semibold'>{lecture.title}</p>
                  <p className='text-sm text-gray-400'>{formatDuration(lecture.duration)}</p>
                </Link>
              ))}
            </div>

            <Link
              to={`/quiz/${courseId}`}
              className='mt-5 block text-center border border-border py-3 rounded-xl font-semibold hover:border-primary transition'
            >
              Take Quiz
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
